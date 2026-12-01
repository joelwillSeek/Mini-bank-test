import { IsNumber, IsPositive } from 'class-validator';

/** HTTP body for the gateway deposit route (account number comes from the URL). */
export class DepositDto {
  @IsNumber()
  @IsPositive()
  amount!: number;
}
