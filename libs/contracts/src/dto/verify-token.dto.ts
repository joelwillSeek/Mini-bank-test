import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class VerifyTokenDto {
  @ApiProperty({ description: 'JWT access token' })
  @IsString()
  token!: string;
}
