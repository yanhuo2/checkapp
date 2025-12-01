import {
  IsString,
  IsOptional,
  IsDateString,
  IsEnum,
  MaxLength,
  IsNotEmpty,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

/**
 * 更新转诊记录DTO
 */
export class UpdateReferralDto {
  @ApiProperty({
    description: "转诊科室名称",
    example: "心内科",
    required: false,
  })
  @IsString()
  @MaxLength(255, { message: "转诊科室名称不能超过255个字符" })
  @IsOptional()
  departmentName?: string;

  @ApiProperty({
    description: "转诊医生",
    example: "张三",
  })
  @IsString()
  @IsNotEmpty({ message: "转诊医生不能为空" })
  @MaxLength(255, { message: "转诊医生不能超过255个字符" })
  doctor: string;

  @ApiProperty({
    description: "转诊日期",
    example: "2025-01-10T14:30:00",
    required: false,
  })
  @IsDateString(
    {},
    { message: "转诊日期格式不正确，请使用YYYY-MM-DDTHH:mm:ss格式" }
  )
  @IsOptional()
  referralDate?: string;

  @ApiProperty({
    description: "期望就诊日期",
    example: "2025-01-15T09:00:00",
    required: false,
  })
  @IsDateString(
    {},
    { message: "期望就诊日期格式不正确，请使用YYYY-MM-DDTHH:mm:ss格式" }
  )
  @IsOptional()
  expectedVisitDate?: string;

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
    description: "转诊描述",
    example: "患者持续胸闷3周，建议尽快完成冠脉造影检查。",
    required: false,
  })
  @IsString()
  @IsOptional()
  referralDescription?: string;

  @ApiProperty({
    description: "优先级",
    enum: ["urgent", "high", "normal"],
    example: "normal",
    required: false,
  })
  @IsEnum(["urgent", "high", "normal"], {
    message: "优先级只能是urgent、high或normal",
  })
  @IsOptional()
  priority?: string;

  @ApiProperty({
    description: "备注说明",
    example: "患者已预约成功",
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;
}
