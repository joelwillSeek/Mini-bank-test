import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

/** Turns errors coming back from microservices into proper HTTP responses. */
@Catch()
export class RpcToHttpFilter implements ExceptionFilter {
  private readonly logger = new Logger('Gateway');

  catch(err: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();

    if (err instanceof HttpException) {
      return res.status(err.getStatus()).json(err.getResponse());
    }

    const e = err as { code?: string; name?: string; message?: unknown };
    const message = typeof err === 'string' ? err : String(e?.message ?? '');

    let status = HttpStatus.BAD_REQUEST;
    let body = message || 'Request failed';

    if (e?.code === 'ECONNREFUSED' || message.includes('ECONNREFUSED')) {
      status = HttpStatus.SERVICE_UNAVAILABLE;
      body = 'A required service is unavailable';
    } else if (e?.name === 'TimeoutError') {
      status = HttpStatus.GATEWAY_TIMEOUT;
      body = 'A required service did not respond in time';
    } else if (/invalid credentials|invalid or expired token/i.test(message)) {
      status = HttpStatus.UNAUTHORIZED;
    } else if (/not found/i.test(message)) {
      status = HttpStatus.NOT_FOUND;
    } else if (/already registered/i.test(message)) {
      status = HttpStatus.CONFLICT;
    } else if (!message) {
      status = HttpStatus.INTERNAL_SERVER_ERROR;
      body = 'Internal server error';
    }

    if (status >= 500) this.logger.error(message || String(err));
    return res.status(status).json({ statusCode: status, message: body });
  }
}
