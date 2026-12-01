import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { NotificationServiceModule } from './notification-service.module.js';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    NotificationServiceModule,
    {
      transport: Transport.TCP,
      options: { host: '0.0.0.0', port: 3003 },
      bufferLogs: true,
    },
  );
  app.useLogger(app.get(Logger));
  await app.listen();
}
await bootstrap();
