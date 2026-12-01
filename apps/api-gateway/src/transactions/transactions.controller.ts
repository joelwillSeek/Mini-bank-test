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
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TRANSACTION, TransferDto } from '@app/contracts';
import { AuthGuard } from '../auth/auth.guard.js';
import { rpc } from '../common/rpc.js';

@ApiTags('transactions')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('transactions')
export class TransactionsController {
  constructor(
    @Inject('TRANSACTION_SERVICE') private readonly transactions: ClientProxy,
  ) {}

  @Post('transfer')
  transfer(@Body() dto: TransferDto) {
    return rpc(this.transactions, TRANSACTION.TRANSFER, dto);
  }

  @Get()
  list(@Query('accountNumber') accountNumber: string) {
    return rpc(this.transactions, TRANSACTION.LIST, { accountNumber });
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return rpc(this.transactions, TRANSACTION.GET, { id });
  }
}
