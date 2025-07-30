import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString, IsBoolean, IsNumber, Min, Max, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateCustomerRelationshipDto } from './create-customer-relationship.dto';

/**
 * 更新客户关系DTO
 */
export class UpdateCustomerRelationshipDto extends PartialType(CreateCustomerRelationshipDto) {
  /**
   * 关系状态
   */
  @IsOptional()
  @IsString({ message: '关系状态必须是字符串' })
  @IsIn(['active', 'inactive'], { message: '关系状态只能是active或inactive' })
  status?: string;

  /**
   * 是否为主要关系人
   */
  @IsOptional()
  @IsBoolean({ message: '是否为主要关系人必须是布尔值' })
  isPrimary?: boolean;

  /**
   * 是否为紧急联系人
   */
  @IsOptional()
  @IsBoolean({ message: '是否为紧急联系人必须是布尔值' })
  emergencyContact?: boolean;

  /**
   * 联系优先级
   */
  @IsOptional()
  @IsNumber({}, { message: '联系优先级必须是数字' })
  @Min(1, { message: '联系优先级最小为1' })
  @Max(999, { message: '联系优先级最大为999' })
  @Type(() => Number)
  contactPriority?: number;

  /**
   * 关系备注
   */
  @IsOptional()
  @IsString({ message: '关系备注必须是字符串' })
  notes?: string;

  /**
   * 关系备注说明
   */
  @IsOptional()
  @IsString({ message: '关系备注说明必须是字符串' })
  remarks?: string;

  /**
   * 操作原因
   */
  @IsOptional()
  @IsString({ message: '操作原因必须是字符串' })
  operationReason?: string;
} 