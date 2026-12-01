import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  ACCOUNT,
  CreateAccountDto,
  CreateCustomerDto,
  DepositDto,
} from '@app/contracts';
import { AuthGuard } from '../auth/auth.guard.js';
import { rpc } from '../common/rpc.js';

@ApiTags('accounts')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller()
export class AccountsController {
  constructor(@Inject('ACCOUNT_SERVICE') private readonly accounts: ClientProxy) {}

  @Post('customers')
  createCustomer(@Body() dto: CreateCustomerDto) {
    return rpc(this.accounts, ACCOUNT.CREATE_CUSTOMER, dto);
  }

  @Post('accounts')
  createAccount(@Body() dto: CreateAccountDto) {
    return rpc(this.accounts, ACCOUNT.CREATE, dto);
  }

  @Get('accounts/:accountNumber')
  getAccount(@Param('accountNumber') accountNumber: string) {
    return rpc(this.accounts, ACCOUNT.GET, { accountNumber });
  }

  @Get('accounts/:accountNumber/balance')
  getBalance(@Param('accountNumber') accountNumber: string) {
    return rpc(this.accounts, ACCOUNT.BALANCE, { accountNumber });
  }

  // Learning shortcut so you can fund accounts from Swagger.
  @Post('accounts/:accountNumber/deposit')
  deposit(@Param('accountNumber') accountNumber: string, @Body() dto: DepositDto) {
    return rpc(this.accounts, ACCOUNT.DEPOSIT, { accountNumber, amount: dto.amount });
  }
}
