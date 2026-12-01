import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CredentialsDto {
  @ApiProperty({ example: 'alice@example.com', description: 'Login email' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'password123', minLength: 8, description: 'At least 8 characters' })
  @IsString()
  @MinLength(8)
  password!: string;
}
