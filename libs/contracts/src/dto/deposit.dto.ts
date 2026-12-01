import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsPositive } from 'class-validator';

/** HTTP body for the gateway deposit route (account number comes from the URL). */
export class DepositDto {
  @ApiProperty({ example: 500, description: 'Amount in ETB, must be positive' })
  @IsNumber()
  @IsPositive()
  amount!: number;
}
