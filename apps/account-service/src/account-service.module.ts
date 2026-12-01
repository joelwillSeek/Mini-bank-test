import { Module } from '@nestjs/common';
import { pinoLoggerModule } from '@app/contracts';
import { AccountServiceController } from './account-service.controller.js';
import { AccountServiceService } from './account-service.service.js';
import { PrismaService } from './prisma.service.js';

@Module({
  imports: [pinoLoggerModule('account-service')],
  controllers: [AccountServiceController],
  providers: [AccountServiceService, PrismaService],
})
export class AccountServiceModule {}
