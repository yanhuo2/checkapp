import {
  IsString,
  IsNumber,
  IsOptional,
  IsDateString,
  IsEnum,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

/**
 * 更新转诊记录DTO
 */
export class UpdateReferralDto {
  @ApiProperty({
    description: "转诊科室ID",
    example: 2,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  departmentId?: number;

  @ApiProperty({
    description: "建议就诊日期",
    example: "2025-01-10",
    required: false,
  })
  @IsDateString({}, { message: "建议就诊日期格式不正确，请使用YYYY-MM-DD格式" })
  @IsOptional()
  referralDate?: string;

  @ApiProperty({
    description: "预约电话",
    example: "010-12345678",
    required: false,
  })
  @IsString()
  @IsOptional()
  appointmentPhone?: string;

  @ApiProperty({
    description: "预约状态",
    enum: ["none", "pending", "confirmed", "cancelled"],
    example: "confirmed",
    required: false,
  })
  @IsEnum(["none", "pending", "confirmed", "cancelled"], {
    message: "预约状态只能是none、pending、confirmed或cancelled",
  })
  @IsOptional()
  appointmentStatus?: string;

  @ApiProperty({
    description: "通知状态",
    enum: ["none", "sent", "failed"],
    example: "sent",
    required: false,
  })
  @IsEnum(["none", "sent", "failed"], {
    message: "通知状态只能是none、sent或failed",
  })
  @IsOptional()
  notificationStatus?: string;

  @ApiProperty({
    description: "备注说明",
    example: "患者已预约成功",
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}
