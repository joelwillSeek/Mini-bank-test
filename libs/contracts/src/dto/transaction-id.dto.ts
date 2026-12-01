import { IsString } from 'class-validator';

export class TransactionIdDto {
  @IsString()
  id!: string;
}
