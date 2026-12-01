import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { TransactionServiceModule } from './transaction-service.module.js';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    TransactionServiceModule,
    {
      transport: Transport.TCP,
      options: { host: '0.0.0.0', port: 3002 },
    },
  );
  await app.listen();
}
await bootstrap();
