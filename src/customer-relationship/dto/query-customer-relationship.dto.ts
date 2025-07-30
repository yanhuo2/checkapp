import { IsOptional, IsNumber, IsString, IsBoolean, IsIn } from 'class-validator';
import { Type, Transform } from 'class-transformer';

/**
 * 查询客户关系DTO
 */
export class QueryCustomerRelationshipDto {
  /**
   * 客户ID
   */
  @IsOptional()
  @IsNumber({}, { message: '客户ID必须是数字' })
  @Type(() => Number)
  customerId?: number;

  /**
   * 关联客户ID
   */
  @IsOptional()
  @IsNumber({}, { message: '关联客户ID必须是数字' })
  @Type(() => Number)
  relatedCustomerId?: number;

  /**
   * 关系类型ID
   */
  @IsOptional()
  @IsNumber({}, { message: '关系类型ID必须是数字' })
  @Type(() => Number)
  relationshipTypeId?: number;

  /**
   * 关系状态
   */
  @IsOptional()
  @IsString({ message: '关系状态必须是字符串' })
  @IsIn(['active', 'inactive'], { message: '关系状态只能是active或inactive' })
  status?: string = 'active';

  /**
   * 是否为主要关系人
   */
  @IsOptional()
  @IsBoolean({ message: '是否为主要关系人必须是布尔值' })
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isPrimary?: boolean;

  /**
   * 是否为紧急联系人
   */
  @IsOptional()
  @IsBoolean({ message: '是否为紧急联系人必须是布尔值' })
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  emergencyContact?: boolean;

  /**
   * 关系类型编码
   */
  @IsOptional()
  @IsString({ message: '关系类型编码必须是字符串' })
  relationshipCode?: string;

  /**
   * 页码
   */
  @IsOptional()
  @IsNumber({}, { message: '页码必须是数字' })
  @Type(() => Number)
  page?: number = 1;

  /**
   * 每页大小
   */
  @IsOptional()
  @IsNumber({}, { message: '每页大小必须是数字' })
  @Type(() => Number)
  pageSize?: number = 10;

  /**
   * 排序字段
   */
  @IsOptional()
  @IsString({ message: '排序字段必须是字符串' })
  @IsIn(['createTime', 'updateTime', 'contactPriority', 'isPrimary'], { 
    message: '排序字段只能是createTime、updateTime、contactPriority或isPrimary' 
  })
  orderBy?: string = 'createTime';

  /**
   * 排序方向
   */
  @IsOptional()
  @IsString({ message: '排序方向必须是字符串' })
  @IsIn(['ASC', 'DESC'], { message: '排序方向只能是ASC或DESC' })
  orderDirection?: 'ASC' | 'DESC' = 'DESC';
} 