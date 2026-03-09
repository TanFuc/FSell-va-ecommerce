import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ValidateCouponDto {
  @ApiProperty({ example: 'SALE10' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ example: 500000 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  orderAmount!: number;
}
