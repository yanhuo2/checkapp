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
    description: "任务编码，唯一标识，由系统自动生成",
    example: "after_check_vip",
    required: false,
  })
  @IsString()
  @IsOptional()
  code?: string;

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
    description: "合并优先级：数值越大，优先级越高",
    example: 0,
    required: false,
  })
  @IsNumber()
  @IsOptional()
  merge_priority?: number;

  @ApiProperty({
    description: "显示排序顺序",
    example: 1,
  })
  @IsNumber()
  sort_order: number;

  @ApiProperty({
    description: "是否启用",
    example: true,
  })
  @IsBoolean()
  is_active: boolean;

  @ApiProperty({
    description: "父级任务ID，用于构建任务层级关系",
    example: 0,
  })
  @IsNumber()
  @IsOptional()
  parent_id: number;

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

  @ApiProperty({
    description: "过滤条件JSON配置",
    example: '{"age_range": [18, 65], "gender": "all"}',
    required: false,
  })
  @IsString()
  @IsOptional()
  filter_json: string;
}
