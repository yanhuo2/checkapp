import { ApiProperty } from "@nestjs/swagger";
import {
  IsString,
  IsNumber,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
} from "class-validator";

export class CreateFollowupTaskDictDto {
  @ApiProperty({
    description: '任务类别，如"检前提醒"、"检后随访"等',
    example: "检后随访",
  })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({
    description: '任务编码，唯一标识，如"before_check"、"after_check_vip"等',
    example: "after_check_vip",
  })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({
    description: '任务名称，如"检前提醒任务"、"VIP检后随访任务"等',
    example: "VIP检后随访任务",
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: "是否有系统自动生成",
    example: true,
  })
  @IsBoolean()
  is_auto: boolean;

  @ApiProperty({
    description: "任务权重分值，用于工作量计算",
    example: 5,
  })
  @IsNumber()
  weight_score: number;

  @ApiProperty({
    description: "显示排序顺序",
    example: 1,
  })
  @IsNumber()
  sort_order: number;

  @ApiProperty({
    description: "是否启用，1-启用，0-禁用",
    example: 1,
  })
  @IsNumber()
  is_active: number;

  @ApiProperty({
    description: "父级任务ID，用于构建任务层级关系",
    example: 0,
  })
  @IsNumber()
  @IsOptional()
  parent_id: number;

  @ApiProperty({
    description: "任务处理器类名，用于责任链模式实现",
    example: "AfterCheckVipHandler",
  })
  @IsString()
  @IsOptional()
  handler_class: string;

  @ApiProperty({
    description: '任务图标类名，如"fas fa-exclamation-triangle"',
    example: "fas fa-exclamation-triangle",
  })
  @IsString()
  @IsOptional()
  icon: string;

  @ApiProperty({
    description: '任务颜色代码，如"#dc3545"',
    example: "#dc3545",
  })
  @IsString()
  @IsOptional()
  color: string;
}
