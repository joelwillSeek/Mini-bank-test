import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class TransactionIdDto {
  @ApiProperty({ example: '9a7e2d44-1b0c-4c58-93e1-6f5a2b8d0c33' })
  @IsString()
  id!: string;
}
