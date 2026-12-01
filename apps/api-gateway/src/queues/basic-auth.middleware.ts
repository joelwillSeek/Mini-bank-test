import { timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * Bull Board can retry and delete jobs and has no login of its own,
 * so protect it with HTTP Basic auth. Set BULL_BOARD_USER / BULL_BOARD_PASSWORD
 * (defaults admin / admin are for local development only).
 */
export function queueBasicAuth(req: Request, res: Response, next: NextFunction) {
  const user = process.env.BULL_BOARD_USER ?? 'admin';
  const password = process.env.BULL_BOARD_PASSWORD ?? 'admin';

  const [type, encoded] = req.headers.authorization?.split(' ') ?? [];
  if (type === 'Basic' && encoded) {
    const [u, ...rest] = Buffer.from(encoded, 'base64').toString().split(':');
    if (safeEqual(u, user) && safeEqual(rest.join(':'), password)) return next();
  }
  res.setHeader('WWW-Authenticate', 'Basic realm="Queues"');
  res.status(401).send('Authentication required');
}
