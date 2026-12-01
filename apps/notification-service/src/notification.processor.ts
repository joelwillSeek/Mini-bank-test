import { Logger } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  NOTIFICATIONS_QUEUE,
  TransferNotificationJob,
} from '@app/contracts';

@Processor(NOTIFICATIONS_QUEUE)
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  async process(job: Job<TransferNotificationJob>) {
    const { transactionId, from, to, amount } = job.data;
    // Fake SMS/email. Replace with a real provider later.
    this.logger.log(
      `[SMS] ${from}: you sent ${amount} ETB to ${to} (tx ${transactionId})`,
    );
    this.logger.log(
      `[SMS] ${to}: you received ${amount} ETB from ${from} (tx ${transactionId})`,
    );
  }
}
