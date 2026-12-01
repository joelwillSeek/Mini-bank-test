import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsPositive, IsString } from 'class-validator';

/** Used for deposit and withdraw between services. */
export class AccountAmountDto {
  @ApiProperty({ example: 'AC1796150000000123' })
  @IsString()
  accountNumber!: string;

  @ApiProperty({ example: 500, description: 'Amount in ETB, must be positive' })
  @IsNumber()
  @IsPositive()
  amount!: number;
}
