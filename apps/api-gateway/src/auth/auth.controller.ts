import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiTags } from '@nestjs/swagger';
import { AUTH, CredentialsDto } from '@app/contracts';
import { rpc } from '../common/rpc.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(@Inject('AUTH_SERVICE') private readonly auth: ClientProxy) {}

  @Post('register')
  register(@Body() dto: CredentialsDto) {
    return rpc(this.auth, AUTH.REGISTER, dto);
  }

  @Post('login')
  login(@Body() dto: CredentialsDto) {
    return rpc(this.auth, AUTH.LOGIN, dto);
  }
}
