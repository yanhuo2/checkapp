import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SummaryEntity } from './entities/summary.entity';
import { SummaryController } from './summary.controller';
import { SummaryService } from './summary.service';

@Module({
  imports: [TypeOrmModule.forFeature([SummaryEntity])],
  controllers: [SummaryController],
  providers: [SummaryService],
  exports: [TypeOrmModule]
})
export class SummaryModule {}
