import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { firstValueFrom } from 'rxjs';
import { ACCOUNT, NOTIFICATIONS_QUEUE } from '@app/contracts';
import { PrismaService } from './prisma.service.js';

function reason(err: unknown): string {
  if (typeof err === 'string') return err;
  const message = (err as { message?: unknown })?.message;
  return typeof message === 'string' ? message : 'Unknown error';
}

@Injectable()
export class TransactionServiceService {
  private readonly logger = new Logger(TransactionServiceService.name);

  constructor(
    private readonly prisma: PrismaService,
    @Inject('ACCOUNT_SERVICE') private readonly accounts: ClientProxy,
    @InjectQueue(NOTIFICATIONS_QUEUE) private readonly notifications: Queue,
  ) {}

  private call<T>(pattern: { readonly cmd: string }, data: unknown) {
    return firstValueFrom(this.accounts.send<T>(pattern, data));
  }

  private async fail(id: string, why: string): Promise<never> {
    await this.prisma.transaction.update({
      where: { id },
      data: { status: 'FAILED', failReason: why },
    });
    throw new RpcException(why);
  }

  async transfer(data: { from: string; to: string; amount: number }) {
    const { from, to, amount } = data;
    if (!(amount > 0)) throw new RpcException('Amount must be positive');
    if (from === to) throw new RpcException('Cannot transfer to same account');

    const tx = await this.prisma.transaction.create({
      data: { fromAccount: from, toAccount: to, amount },
    });

    // 1. Make sure both accounts exist before moving any money.
    try {
      await this.call(ACCOUNT.GET, { accountNumber: from });
      await this.call(ACCOUNT.GET, { accountNumber: to });
    } catch (err) {
      return this.fail(tx.id, reason(err));
    }

    // 2. Debit sender (atomic, refuses if funds are insufficient).
    try {
      await this.call(ACCOUNT.WITHDRAW, { accountNumber: from, amount });
    } catch (err) {
      return this.fail(tx.id, reason(err));
    }

    // 3. Credit recipient. If it fails, give the money back (compensation).
    try {
      await this.call(ACCOUNT.DEPOSIT, { accountNumber: to, amount });
    } catch (err) {
      try {
        await this.call(ACCOUNT.DEPOSIT, { accountNumber: from, amount });
        return this.fail(tx.id, `Credit failed, refunded: ${reason(err)}`);
      } catch (refundErr) {
        this.logger.error(
          `Refund failed for ${tx.id}, manual fix needed: ${reason(refundErr)}`,
        );
        return this.fail(
          tx.id,
          `Credit failed and refund failed: ${reason(err)}`,
        );
      }
    }

    const done = await this.prisma.transaction.update({
      where: { id: tx.id },
      data: { status: 'COMPLETED' },
    });

    // 4. Notify asynchronously. A notification problem must not fail the transfer.
    try {
      await this.notifications.add(
        'transfer',
        { transactionId: done.id, from, to, amount },
        {
          attempts: 3,
          backoff: { type: 'exponential', delay: 1000 },
          // Keep the last 100 jobs so they show up in the Bull Board dashboard.
          removeOnComplete: { count: 100 },
          removeOnFail: { count: 100 },
        },
      );
    } catch (err) {
      this.logger.warn(`Could not queue notification: ${reason(err)}`);
    }

    return done;
  }

  async get(id: string) {
    const tx = await this.prisma.transaction.findUnique({ where: { id } });
    if (!tx) throw new RpcException('Transaction not found');
    return tx;
  }

  listForAccount(accountNumber: string) {
    return this.prisma.transaction.findMany({
      where: {
        OR: [{ fromAccount: accountNumber }, { toAccount: accountNumber }],
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
