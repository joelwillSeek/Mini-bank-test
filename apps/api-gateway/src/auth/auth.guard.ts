import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import type { Request } from 'express';
import { AUTH } from '@app/contracts';
import { rpc } from '../common/rpc.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject('AUTH_SERVICE') private readonly auth: ClientProxy) {}

  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest<Request>();
    const [type, token] = req.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing bearer token');
    }
    // Throws (mapped to 401) if token is invalid or expired.
    (req as Request & { user?: unknown }).user = await rpc(
      this.auth,
      AUTH.VERIFY,
      { token },
    );
    return true;
  }
}
