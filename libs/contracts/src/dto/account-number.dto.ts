import { IsString } from 'class-validator';

export class AccountNumberDto {
  @IsString()
  accountNumber!: string;
}
