import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { rpcValidationPipe } from '@app/contracts';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { AuthServiceModule } from './auth-service.module.js';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AuthServiceModule,
    {
      transport: Transport.TCP,
      options: { host: '0.0.0.0', port: 3004 },
      bufferLogs: true,
    },
  );
  app.useLogger(app.get(Logger));
  app.useGlobalPipes(rpcValidationPipe());
  await app.listen();
}
await bootstrap();
