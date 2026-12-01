import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { TRANSACTION, TransferDto } from '@app/contracts';
import { AuthGuard } from '../auth/auth.guard.js';
import { rpc } from '../common/rpc.js';

const transactionExample = {
  id: '9a7e2d44-1b0c-4c58-93e1-6f5a2b8d0c33',
  fromAccount: 'AC1796150000000123',
  toAccount: 'AC1796150000000456',
  amount: '500',
  status: 'COMPLETED',
  failReason: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:01.000Z',
};

const unauthorized = {
  status: 401,
  description: 'Missing or invalid token',
  schema: { example: { statusCode: 401, message: 'Missing bearer token' } },
};

@ApiTags('transactions')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(
    @Inject('TRANSACTION_SERVICE') private readonly transactions: ClientProxy,
  ) {}

  @Post('transfer')
  @ApiOperation({
    summary: 'Transfer money between two accounts',
    description:
      'Use account NUMBERS (AC...). Debits the sender, credits the recipient, records the transaction and queues a notification. If crediting fails the sender is refunded.',
  })
  @ApiResponse({ status: 201, description: 'Transfer completed', schema: { example: transactionExample } })
  @ApiResponse({
    status: 400,
    description: 'Insufficient funds, same account, bad amount, or unknown account',
    schema: { example: { statusCode: 400, message: 'Insufficient funds' } },
  })
  @ApiResponse({
    status: 503,
    description: 'A required service is down',
    schema: { example: { statusCode: 503, message: 'A required service is unavailable' } },
  })
  @ApiResponse(unauthorized)
  transfer(@Body() dto: TransferDto) {
    return rpc(this.transactions, TRANSACTION.TRANSFER, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List transactions where the account sent or received money' })
  @ApiQuery({ name: 'accountNumber', example: 'AC1796150000000123' })
  @ApiResponse({ status: 200, description: 'Newest first', schema: { example: [transactionExample] } })
  @ApiResponse(unauthorized)
  list(@Query('accountNumber') accountNumber: string) {
    return rpc(this.transactions, TRANSACTION.LIST, { accountNumber });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one transaction' })
  @ApiParam({ name: 'id', example: '9a7e2d44-1b0c-4c58-93e1-6f5a2b8d0c33' })
  @ApiResponse({ status: 200, description: 'The transaction', schema: { example: transactionExample } })
  @ApiResponse({
    status: 404,
    description: 'Transaction not found',
    schema: { example: { statusCode: 404, message: 'Transaction not found' } },
  })
  @ApiResponse(unauthorized)
  get(@Param('id') id: string) {
    return rpc(this.transactions, TRANSACTION.GET, { id });
  }
}
