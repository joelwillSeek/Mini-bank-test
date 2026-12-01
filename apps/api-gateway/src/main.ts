import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { RpcToHttpFilter } from './common/rpc-exception.filter.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.useGlobalFilters(new RpcToHttpFilter());

  const config = new DocumentBuilder()
    .setTitle('Mini Bank')
    .setDescription(
      'API gateway for the mini bank microservices.\n\n' +
        '1. POST /auth/register, then POST /auth/login.\n' +
        '2. Click Authorize and paste the accessToken. It is remembered after a reload.\n' +
        '3. Create a customer, open an account, deposit money, then transfer.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config), {
    swaggerOptions: { persistAuthorization: true },
  });

  await app.listen(3000);
}
await bootstrap();
