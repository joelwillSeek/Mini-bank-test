import { Module } from '@nestjs/common';
import { pinoLoggerModule } from '@app/contracts';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthController } from './auth/auth.controller.js';
import { AuthGuard } from './auth/auth.guard.js';
import { AccountsController } from './accounts/accounts.controller.js';
import { TransactionsController } from './transactions/transactions.controller.js';

const tcp = (name: string, hostEnv: string, port: number) => ({
  name,
  transport: Transport.TCP as const,
  options: { host: process.env[hostEnv] ?? '127.0.0.1', port },
});

@Module({
  imports: [
    pinoLoggerModule('gateway'),
    ClientsModule.register([
      tcp('AUTH_SERVICE', 'AUTH_SERVICE_HOST', 3004),
      tcp('ACCOUNT_SERVICE', 'ACCOUNT_SERVICE_HOST', 3001),
      tcp('TRANSACTION_SERVICE', 'TRANSACTION_SERVICE_HOST', 3002),
    ]),
  ],
  controllers: [AuthController, AccountsController, TransactionsController],
  providers: [AuthGuard],
})
export class AppModule {}
