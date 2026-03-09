import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { UpsertSiteSettingDto } from './upsert-site-setting.dto';

export class UpsertManySettingsDto {
  @ApiProperty({ type: [UpsertSiteSettingDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpsertSiteSettingDto)
  settings: UpsertSiteSettingDto[];
}
