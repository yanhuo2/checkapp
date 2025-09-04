import { IsOptional, IsString, IsNumber } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";

export class QueryTelRecordDto {
  @ApiProperty({ description: "请求ID", required: false })
  @IsOptional()
  @IsString()
  request_id?: string;

  @ApiProperty({ description: "会话ID", required: false })
  @IsOptional()
  @IsString()
  session_id?: string;

  @ApiProperty({ description: "录音ID", required: false })
  @IsOptional()
  @IsString()
  record_id?: string;

  @ApiProperty({ description: "主叫号码", required: false })
  @IsOptional()
  @IsString()
  caller?: string;

  @ApiProperty({ description: "被叫号码", required: false })
  @IsOptional()
  @IsString()
  callee?: string;

  @ApiProperty({ description: "开始时间戳", required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  start_time?: number;

  @ApiProperty({ description: "结束时间戳", required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  end_time?: number;

  @ApiProperty({ description: "呼叫方向", required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  direction?: number;

  @ApiProperty({ description: "通话类型", required: false })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  call_type?: number;

  @ApiProperty({ description: "页码", required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number = 1;

  @ApiProperty({ description: "每页数量", required: false, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page_size?: number = 20;
}
