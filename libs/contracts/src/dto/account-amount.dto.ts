import { IsNumber, IsPositive, IsString } from 'class-validator';

/** Used for deposit and withdraw between services. */
export class AccountAmountDto {
  @IsString()
  accountNumber!: string;

  @IsNumber()
  @IsPositive()
  amount!: number;
}
