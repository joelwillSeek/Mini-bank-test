import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsPositive, IsUUID } from 'class-validator';

export class CreateAccountDto {
  @ApiProperty({
    example: '3f2b8c1e-9d4a-4f6b-8a57-2c1d0e9b7a11',
    description: 'id returned by POST /customers',
  })
  @IsUUID()
  customerId!: string;

  @ApiPropertyOptional({ example: 1000, description: 'Starting balance in ETB. Defaults to 0.' })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  initialBalance?: number;
}
