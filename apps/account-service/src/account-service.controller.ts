import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  ACCOUNT,
  AccountAmountDto,
  AccountNumberDto,
  CreateAccountDto,
  CreateCustomerDto,
} from '@app/contracts';
import { AccountServiceService } from './account-service.service.js';

@Controller()
export class AccountServiceController {
  constructor(private readonly accounts: AccountServiceService) {}

  @MessagePattern(ACCOUNT.CREATE_CUSTOMER)
  createCustomer(@Payload() data: CreateCustomerDto) {
    return this.accounts.createCustomer(data);
  }

  @MessagePattern(ACCOUNT.CREATE)
  createAccount(
    @Payload() data: CreateAccountDto,
  ) {
    return this.accounts.createAccount(data);
  }

  @MessagePattern(ACCOUNT.LIST)
  listAccounts() {
    return this.accounts.listAccounts();
  }

  @MessagePattern(ACCOUNT.GET)
  getAccount(@Payload() data: AccountNumberDto) {
    return this.accounts.getAccount(data.accountNumber);
  }

  @MessagePattern(ACCOUNT.BALANCE)
  getBalance(@Payload() data: AccountNumberDto) {
    return this.accounts.getBalance(data.accountNumber);
  }

  @MessagePattern(ACCOUNT.DEPOSIT)
  deposit(@Payload() data: AccountAmountDto) {
    return this.accounts.deposit(data.accountNumber, data.amount);
  }

  @MessagePattern(ACCOUNT.WITHDRAW)
  withdraw(@Payload() data: AccountAmountDto) {
    return this.accounts.withdraw(data.accountNumber, data.amount);
  }
}
