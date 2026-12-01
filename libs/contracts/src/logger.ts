import { LoggerModule } from 'nestjs-pino';

/**
 * Shared pino setup. Logs are raw JSON, one object per line, in every environment.
 * Set LOG_LEVEL (debug, info, warn, error) to change verbosity.
 */
export const pinoLoggerModule = (serviceName: string) =>
  LoggerModule.forRoot({
    pinoHttp: {
      name: serviceName,
      level: process.env.LOG_LEVEL ?? 'info',
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    },
  });
