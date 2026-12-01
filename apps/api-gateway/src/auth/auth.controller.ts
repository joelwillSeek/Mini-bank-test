import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AUTH, CredentialsDto } from '@app/contracts';
import { rpc } from '../common/rpc.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(@Inject('AUTH_SERVICE') private readonly auth: ClientProxy) {}

  @Post('register')
  @ApiOperation({ summary: 'Create a login (email + password)' })
  @ApiResponse({
    status: 201,
    description: 'User created',
    schema: { example: { id: '5c0e7a52-3f1d-4a8b-9d62-0b7e1f4c9a10', email: 'alice@example.com' } },
  })
  @ApiResponse({
    status: 409,
    description: 'Email already registered',
    schema: { example: { statusCode: 409, message: 'Email already registered' } },
  })
  register(@Body() dto: CredentialsDto) {
    return rpc(this.auth, AUTH.REGISTER, dto);
  }

  @Post('login')
  @ApiOperation({
    summary: 'Log in and get a JWT',
    description: 'Copy accessToken, click Authorize (top right) and paste it. It is kept after a page reload.',
  })
  @ApiResponse({
    status: 201,
    description: 'Logged in',
    schema: { example: { accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' } },
  })
  @ApiResponse({
    status: 401,
    description: 'Wrong email or password',
    schema: { example: { statusCode: 401, message: 'Invalid credentials' } },
  })
  login(@Body() dto: CredentialsDto) {
    return rpc(this.auth, AUTH.LOGIN, dto);
  }
}
