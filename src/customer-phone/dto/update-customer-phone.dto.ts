import { IsString, IsOptional, IsBoolean } from 'class-validator';

/**
 * 更新客户手机号码DTO
 */
export class UpdateCustomerPhoneDto {
  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  label?: string;

  @IsBoolean()
  @IsOptional()
  isPrimary?: boolean;
}

