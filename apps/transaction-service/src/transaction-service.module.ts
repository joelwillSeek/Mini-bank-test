import { Module } from '@nestjs/common';
import { pinoLoggerModule } from '@app/contracts';
import { BullModule } from '@nestjs/bullmq';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TransactionServiceController } from './transaction-service.controller.js';
import { NOTIFICATIONS_QUEUE } from '@app/contracts';
import { TransactionServiceService } from './transaction-service.service.js';
import { PrismaService } from './prisma.service.js';

@Module({
  imports: [
    pinoLoggerModule('transaction-service'),
    ClientsModule.register([
      {
        name: 'ACCOUNT_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.ACCOUNT_SERVICE_HOST ?? '127.0.0.1',
          port: 3001,
        },
      },
    ]),
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST ?? '127.0.0.1',
        port: 6379,
      },
    }),
    BullModule.registerQueue({ name: NOTIFICATIONS_QUEUE }),
  ],
  controllers: [TransactionServiceController],
  providers: [TransactionServiceService, PrismaService],
})
export class TransactionServiceModule {}
