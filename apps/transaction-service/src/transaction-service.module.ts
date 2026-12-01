import { Module } from '@nestjs/common';
import { TransactionServiceController } from './transaction-service.controller.js';
import { TransactionServiceService } from './transaction-service.service.js';

@Module({
  imports: [],
  controllers: [TransactionServiceController],
  providers: [TransactionServiceService],
})
export class TransactionServiceModule {}
