import { IsString, IsNotEmpty, IsOptional, IsNumber, IsBoolean } from 'class-validator';

/**
 * 创建客户手机号码DTO
 */
export class CreateCustomerPhoneDto {
  @IsNumber()
  @IsNotEmpty()
  customerId: number;

  @IsString()
  @IsOptional()
  phone: string;

  @IsString()
  @IsOptional()
  label?: string;

  @IsBoolean()
  @IsOptional()
  isPrimary?: boolean;
}

