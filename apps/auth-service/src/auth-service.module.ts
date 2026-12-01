import { Module } from '@nestjs/common';
import { pinoLoggerModule } from '@app/contracts';
import { JwtModule } from '@nestjs/jwt';
import { AuthServiceController } from './auth-service.controller.js';
import { AuthServiceService } from './auth-service.service.js';
import { PrismaService } from './prisma.service.js';

@Module({
  imports: [
    pinoLoggerModule('auth-service'),
    JwtModule.register({
      secret: process.env.JWT_SECRET ?? 'dev-only-secret-change-me',
      signOptions: { expiresIn: '1h' },
    }),
  ],
  controllers: [AuthServiceController],
  providers: [AuthServiceService, PrismaService],
})
export class AuthServiceModule {}
