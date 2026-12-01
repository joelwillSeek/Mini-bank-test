import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class CreateCustomerDto {
  @ApiProperty({ example: 'Alice Bekele', description: 'Full name' })
  @IsString()
  name!: string;

  @ApiProperty({ example: 'alice@example.com', description: 'Must be unique' })
  @IsEmail()
  email!: string;
}
