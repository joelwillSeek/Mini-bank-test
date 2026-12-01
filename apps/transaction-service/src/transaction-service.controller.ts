import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AccountNumberDto, TRANSACTION, TransactionIdDto, TransferDto } from '@app/contracts';
import { TransactionServiceService } from './transaction-service.service.js';

@Controller()
export class TransactionServiceController {
  constructor(private readonly transactions: TransactionServiceService) {}

  @MessagePattern(TRANSACTION.TRANSFER)
  transfer(@Payload() data: TransferDto) {
    return this.transactions.transfer(data);
  }

  @MessagePattern(TRANSACTION.GET)
  get(@Payload() data: TransactionIdDto) {
    return this.transactions.get(data.id);
  }

  @MessagePattern(TRANSACTION.LIST)
  list(@Payload() data: AccountNumberDto) {
    return this.transactions.listForAccount(data.accountNumber);
  }
}
