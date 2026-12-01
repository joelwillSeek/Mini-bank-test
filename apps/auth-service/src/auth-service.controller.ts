import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AUTH, CredentialsDto, VerifyTokenDto } from '@app/contracts';
import { AuthServiceService } from './auth-service.service.js';

@Controller()
export class AuthServiceController {
  constructor(private readonly auth: AuthServiceService) {}

  @MessagePattern(AUTH.REGISTER)
  register(@Payload() data: CredentialsDto) {
    return this.auth.register(data);
  }

  @MessagePattern(AUTH.LOGIN)
  login(@Payload() data: CredentialsDto) {
    return this.auth.login(data);
  }

  @MessagePattern(AUTH.VERIFY)
  verify(@Payload() data: VerifyTokenDto) {
    return this.auth.verify(data.token);
  }
}
