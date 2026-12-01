import { NestFactory } from '@nestjs/core';
import { TransactionServiceModule } from './transaction-service.module.js';

async function bootstrap() {
  const app = await NestFactory.create(TransactionServiceModule);
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
