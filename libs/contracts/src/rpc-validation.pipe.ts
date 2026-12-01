import { ValidationError, ValidationPipe } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';

/**
 * ValidationPipe for microservices. The default one throws an HTTP error,
 * which makes no sense over TCP, so we throw an RpcException instead.
 */
export const rpcValidationPipe = () =>
  new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: (errors: ValidationError[]) =>
      new RpcException(
        errors.flatMap((e) => Object.values(e.constraints ?? {})).join(', '),
      ),
  });
