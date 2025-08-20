import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsNumber,
  IsDate,
  IsNotEmpty,
  IsOptional,
} from "class-validator";
import { Type } from "class-transformer";

export class CreateFollowupTaskDto {
  @ApiProperty({
    description: "关联随访任务字典表的ID",
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  dict_id: number;

  @ApiProperty({
    description: "关联客户表的ID",
    example: 100,
  })
  @IsNumber()
  @IsNotEmpty()
  customer_id: number;

  @ApiProperty({
    description: "关联负责的客服人员ID",
    example: 5,
  })
  @IsNumber()
  @IsNotEmpty()
  staff_id: number;

  @ApiProperty({
    description:
      '任务状态，如"pending"(待处理)、"processing"(处理中)、"completed"(已完成)、"cancelled"(已取消)',
    example: "pending",
  })
  @IsString()
  @IsNotEmpty()
  status: string;

  @ApiProperty({
    description: '任务优先级，如"high"、"normal"、"low"',
    example: "normal",
  })
  @IsString()
  @IsNotEmpty()
  priority: string;

  @ApiProperty({
    description: "预计下次拨打时间",
    example: "2023-08-01T09:00:00",
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  scheduled_time: Date;

  @ApiProperty({
    description: "沟通时间",
    example: "2023-07-25T14:30:00",
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  communication_time: Date;

  @ApiProperty({
    description: '任务处理结果，如"成功"、"拒绝"、"未接通"等',
    example: "成功",
  })
  @IsString()
  @IsOptional()
  result: string;

  @ApiProperty({
    description: '联系方式，如"phone"、"wechat"、"sms"',
    example: "phone",
  })
  @IsString()
  @IsOptional()
  contact_method: string;

  @ApiProperty({
    description: "任务标题",
    example: "VIP客户检后随访",
  })
  @IsString()
  @IsOptional()
  title: string;

  @ApiProperty({
    description: "备注信息",
    example: "客户对检查结果非常满意",
  })
  @IsString()
  @IsOptional()
  notes: string;

  @ApiProperty({
    description: "任务权重分值(从字典表继承)",
    example: 5,
  })
  @IsNumber()
  @IsOptional()
  weight_score: number;

  @ApiProperty({
    description: "订单ID",
    example: 1001,
  })
  @IsNumber()
  @IsOptional()
  order_id: number;

  @ApiProperty({
    description: "任务起始时间",
    example: "2023-08-01T00:00:00",
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  startDateTime: Date;

  @ApiProperty({
    description: "任务截至时间",
    example: "2023-08-01T23:59:59",
  })
  @Type(() => Date)
  @IsDate()
  @IsOptional()
  endDateTime: Date;

  @ApiProperty({
    description: "院区ID",
    example: 1,
  })
  @IsNumber()
  @IsOptional()
  group_id: number;
}
