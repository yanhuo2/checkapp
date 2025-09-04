import { ApiProperty } from "@nestjs/swagger";
import { IsString, IsEnum } from "class-validator";

export enum FileType {
  RECORD = "record",
}

export class UploadFileDto {
  @ApiProperty({ description: "文件类型", enum: FileType })
  @IsEnum(FileType)
  type: FileType;

  @ApiProperty({ description: "记录ID（当type为record时必填）" })
  @IsString()
  record_id: string;
}
