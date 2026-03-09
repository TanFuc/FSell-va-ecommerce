import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class UpsertSiteSettingDto {
  @ApiProperty({ example: 'site_name' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  key: string;

  @ApiProperty({ example: 'Tiệm Bánh Nhà Làm' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  value: string;
}
