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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  ACCOUNT,
  CreateAccountDto,
  CreateCustomerDto,
  DepositDto,
} from '@app/contracts';
import { AuthGuard } from '../auth/auth.guard.js';
import { rpc } from '../common/rpc.js';

const customerExample = {
  id: '3f2b8c1e-9d4a-4f6b-8a57-2c1d0e9b7a11',
  name: 'Alice Bekele',
  email: 'alice@example.com',
  createdAt: '2026-12-01T09:30:00.000Z',
};

const accountExample = {
  id: '7d1f4a90-6b2e-4c3d-8e55-1a9c0b2f7d42',
  accountNumber: 'AC1796150000000123',
  customerId: customerExample.id,
  balance: '1000',
  createdAt: '2026-12-01T09:31:00.000Z',
};

const unauthorized = {
  status: 401,
  description: 'Missing or invalid token',
  schema: { example: { statusCode: 401, message: 'Missing bearer token' } },
};
const notFound = {
  status: 404,
  description: 'Account not found',
  schema: { example: { statusCode: 404, message: 'Account not found' } },
};
const accountNumberParam = {
  name: 'accountNumber',
  description: 'The AC... number, not the id',
  example: 'AC1796150000000123',
};

@ApiTags('accounts')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller()
export class AccountsController {
  constructor(@Inject('ACCOUNT_SERVICE') private readonly accounts: ClientProxy) {}

  @Post('customers')
  @ApiOperation({ summary: 'Create a customer' })
  @ApiResponse({ status: 201, description: 'Customer created', schema: { example: customerExample } })
  @ApiResponse(unauthorized)
  createCustomer(@Body() dto: CreateCustomerDto) {
    return rpc(this.accounts, ACCOUNT.CREATE_CUSTOMER, dto);
  }

  @Post('accounts')
  @ApiOperation({ summary: 'Open an account for a customer' })
  @ApiResponse({ status: 201, description: 'Account created', schema: { example: accountExample } })
  @ApiResponse(unauthorized)
  createAccount(@Body() dto: CreateAccountDto) {
    return rpc(this.accounts, ACCOUNT.CREATE, dto);
  }

  @Get('accounts')
  @ApiOperation({ summary: 'List all accounts, newest first' })
  @ApiResponse({
    status: 200,
    description: 'All accounts with their owner',
    schema: { example: [{ ...accountExample, customer: { id: customerExample.id, name: 'Alice Bekele', email: 'alice@example.com' } }] },
  })
  @ApiResponse(unauthorized)
  listAccounts() {
    return rpc(this.accounts, ACCOUNT.LIST, {});
  }

  @Get('accounts/:accountNumber')
  @ApiOperation({ summary: 'Get one account' })
  @ApiParam(accountNumberParam)
  @ApiResponse({ status: 200, description: 'The account', schema: { example: accountExample } })
  @ApiResponse(notFound)
  @ApiResponse(unauthorized)
  getAccount(@Param('accountNumber') accountNumber: string) {
    return rpc(this.accounts, ACCOUNT.GET, { accountNumber });
  }

  @Get('accounts/:accountNumber/balance')
  @ApiOperation({ summary: 'Get an account balance' })
  @ApiParam(accountNumberParam)
  @ApiResponse({
    status: 200,
    description: 'Current balance in ETB',
    schema: { example: { accountNumber: 'AC1796150000000123', balance: '1000' } },
  })
  @ApiResponse(notFound)
  @ApiResponse(unauthorized)
  getBalance(@Param('accountNumber') accountNumber: string) {
    return rpc(this.accounts, ACCOUNT.BALANCE, { accountNumber });
  }

  // Learning shortcut so you can fund accounts from Swagger.
  @Post('accounts/:accountNumber/deposit')
  @ApiOperation({
    summary: 'Add money to an account (testing shortcut)',
    description: 'A real bank would not expose this. It is here so you can fund accounts while learning.',
  })
  @ApiParam(accountNumberParam)
  @ApiResponse({
    status: 201,
    description: 'Account with the new balance',
    schema: { example: { ...accountExample, balance: '1500' } },
  })
  @ApiResponse(notFound)
  @ApiResponse(unauthorized)
  deposit(@Param('accountNumber') accountNumber: string, @Body() dto: DepositDto) {
    return rpc(this.accounts, ACCOUNT.DEPOSIT, { accountNumber, amount: dto.amount });
  }
}
