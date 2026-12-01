import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { rpcValidationPipe } from '@app/contracts';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { TransactionServiceModule } from './transaction-service.module.js';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    TransactionServiceModule,
    {
      transport: Transport.TCP,
      options: { host: '0.0.0.0', port: 3002 },
      bufferLogs: true,
    },
  );
  app.useLogger(app.get(Logger));
  app.useGlobalPipes(rpcValidationPipe());
  await app.listen();
}
await bootstrap();
