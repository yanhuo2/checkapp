import { HospitalSystemApi } from "src/hospital/entities/hospital-system-api.entity";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsBoolean, IsNumber, ValidateNested } from "class-validator";
class GenerateOptionsDto {
  @ApiProperty()
  @IsNumber()
  orderInternalId: number;
  @ApiProperty({ required: false })
  @IsNumber()
  hospitalId?: number;
  @ApiProperty({ required: false })
  @IsNumber()
  systemId?: number;
  @ApiProperty({ required: false })
  @IsNumber()
  apiId?: number;
  @ApiProperty({ required: false })
  @IsBoolean()
  isUpdate?: boolean;
}
class GenerateApiConfig extends HospitalSystemApi {}

export class GenerateTaskDto {
  @ApiProperty({ description: "任务生成选项", type: GenerateOptionsDto })
  @ValidateNested()
  @Type(() => GenerateOptionsDto)
  options: GenerateOptionsDto;

  @ApiProperty({ description: "API配置", type: GenerateApiConfig })
  @ValidateNested()
  @Type(() => GenerateApiConfig)
  apiConfig: GenerateApiConfig;
}
