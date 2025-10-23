import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FollowupQuickOptionController } from './followup-quick-option.controller';
import { FollowupQuickOptionService } from './followup-quick-option.service';
import { FollowupQuickOptionCategory } from './entities/followup-quick-option-category.entity';
import { FollowupQuickOption } from './entities/followup-quick-option.entity';
import { FollowupPaymentOption } from './entities/followup-payment-option.entity';

/**
 * 随访快捷选项模块
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      FollowupQuickOptionCategory,
      FollowupQuickOption,
      FollowupPaymentOption,
    ]),
  ],
  controllers: [FollowupQuickOptionController],
  providers: [FollowupQuickOptionService],
  exports: [FollowupQuickOptionService],
})
export class FollowupQuickOptionModule {}

