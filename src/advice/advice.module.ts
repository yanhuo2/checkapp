import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceController } from './advice.controller';
import { AdviceService } from './advice.service';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';
import { AdviceModule as AdviceModuleEntity } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Customer } from '../customer/entities/customer.entity';
import { Review } from '../review/entities/review.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';
import { OrderSummaryEntity } from '../data-sync/entities/order-summary.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Advice,
      User,
      AdviceModuleEntity,
      AdviceType,
      Customer,
      Review,
      SummaryEntity,
      OrderSummaryEntity
    ]),
  ],
  controllers: [AdviceController],
  providers: [AdviceService],
  exports: [AdviceService],
})
export class AdviceModule {}
