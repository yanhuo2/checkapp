import { IsNotEmpty, IsNumber, IsOptional, IsString, IsBoolean, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * 创建客户关系DTO
 */
export class CreateCustomerRelationshipDto {
  /**
   * 客户ID（关系发起方）
   */
  @IsNotEmpty({ message: '客户ID不能为空' })
  @IsNumber({}, { message: '客户ID必须是数字' })
  @Type(() => Number)
  customerId: number;

  /**
   * 关联的客户ID（关系接收方）
   */
  @IsNotEmpty({ message: '关联客户ID不能为空' })
  @IsNumber({}, { message: '关联客户ID必须是数字' })
  @Type(() => Number)
  relatedCustomerId: number;

  /**
   * 关系类型ID
   */
  @IsNotEmpty({ message: '关系类型ID不能为空' })
  @IsNumber({}, { message: '关系类型ID必须是数字' })
  @Type(() => Number)
  relationshipTypeId: number;

  /**
   * 是否为主要关系人
   */
  @IsOptional()
  @IsBoolean({ message: '是否为主要关系人必须是布尔值' })
  isPrimary?: boolean = false;

  /**
   * 关系备注
   */
  @IsOptional()
  @IsString({ message: '关系备注必须是字符串' })
  notes?: string;

  /**
   * 是否为紧急联系人
   */
  @IsOptional()
  @IsBoolean({ message: '是否为紧急联系人必须是布尔值' })
  emergencyContact?: boolean = false;

  /**
   * 联系优先级
   */
  @IsOptional()
  @IsNumber({}, { message: '联系优先级必须是数字' })
  @Min(1, { message: '联系优先级最小为1' })
  @Max(999, { message: '联系优先级最大为999' })
  @Type(() => Number)
  contactPriority?: number = 99;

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