import { IsNumber, IsOptional, IsPositive, IsUUID } from 'class-validator';

export class CreateAccountDto {
  @IsUUID()
  customerId!: string;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  initialBalance?: number;
}
