import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class AccountNumberDto {
  @ApiProperty({ example: 'AC1796150000000123' })
  @IsString()
  accountNumber!: string;
}
