import { PartialType } from '@nestjs/swagger';
import { CreatePaymentOptionDto } from './create-payment-option.dto';

/**
 * 更新支付方式选项DTO
 */
export class UpdatePaymentOptionDto extends PartialType(CreatePaymentOptionDto) {}

