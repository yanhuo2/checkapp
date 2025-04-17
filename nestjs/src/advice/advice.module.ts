import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceController } from './advice.controller';
import { AdviceService } from './advice.service';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';
import { AdviceModule as AdviceModuleEntity } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Order } from '../order/entities/order.entity';
import { Review } from '../review/entities/review.entity';
import { ReviewSummary } from '../review-summary/entities/review-summary.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Advice,
      User,
      AdviceModuleEntity,
      AdviceType,
      Order,
      Review,
      ReviewSummary,
      SummaryEntity,
    ]),
  ],
  controllers: [AdviceController],
  providers: [AdviceService],
  exports: [AdviceService],
})
export class AdviceModule {}
