import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceController } from './advice.controller';
import { AdviceService } from './advice.service';
import { ReviewSummaryModule } from '../review-summary/review-summary.module';
import { Advice } from './entities/advice.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Advice]), ReviewSummaryModule],
  controllers: [AdviceController],
  providers: [AdviceService],
})
export class AdviceModule {}
