import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsPositive, IsString } from 'class-validator';

export class TransferDto {
  @ApiProperty({
    example: 'AC1796150000000123',
    description: 'Sender account NUMBER (the AC... value, not the id)',
  })
  @IsString()
  from!: string;

  @ApiProperty({
    example: 'AC1796150000000456',
    description: 'Recipient account NUMBER. Must differ from the sender.',
  })
  @IsString()
  to!: string;

  @ApiProperty({ example: 500, description: 'Amount in ETB, must be positive' })
  @IsNumber()
  @IsPositive()
  amount!: number;
}
