import { Module } from '@nestjs/common';
import { pinoLoggerModule } from '@app/contracts';
import { BullModule } from '@nestjs/bullmq';
import { NOTIFICATIONS_QUEUE } from '@app/contracts';
import { NotificationProcessor } from './notification.processor.js';

@Module({
  imports: [
    pinoLoggerModule('notification-service'),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST ?? '127.0.0.1',
        port: 6379,
      },
    }),
    BullModule.registerQueue({ name: NOTIFICATIONS_QUEUE }),
  ],
  providers: [NotificationProcessor],
})
export class NotificationServiceModule {}
