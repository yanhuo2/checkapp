             import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from '../user/user.module';
import { AdviceTypeModule } from '../advice-type/advice-type.module';
import { OrderModule } from '../order/order.module';
import { ReviewModule } from '../review/review.module';
import { SummaryModule } from '../summary/summary.module';
import { AdviceController } from './advice.controller';
import { AdviceService } from './advice.service';
import { ReviewSummaryModule } from '../review-summary/review-summary.module';
import { Advice } from './entities/advice.entity';
import { AdviceModule as AdviceModuleEntity } from '../advice-module/entities/advice-module.entity';
import { AdviceRepository } from './entities/advice.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([Advice, AdviceModuleEntity]),
    ReviewSummaryModule,
    forwardRef(() => UserModule),
    AdviceTypeModule,
    OrderModule,
    ReviewModule,
    SummaryModule
  ],
  controllers: [AdviceController],
  providers: [AdviceService, AdviceRepository],
  exports: [AdviceService, AdviceRepository],
})
export class AdviceModule {}
