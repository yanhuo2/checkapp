import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsEnum, IsOptional } from "class-validator";

export enum FileType {
  RECORD = "record",
  RREVIEW = "review",
}

export class UploadFileDto {
  @ApiProperty({ description: "文件类型", enum: FileType })
  @IsEnum(FileType)
  type: FileType;

  @ApiProperty({
    description: "记录ID（当type为record时必填）",
    required: false,
  })
  @IsString()
  @IsOptional()
  record_id?: string;

  @ApiProperty({
    description: "订单号（当type为review时必填）",
    required: false,
  })
  @IsString()
  @IsOptional()
  orderCode?: string;

  @ApiProperty({
    description: "用户名称（当type为review时必填）",
    required: false,
  })
  @IsString()
  @IsOptional()
  customerName?: string;
}
