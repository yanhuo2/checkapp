import { Module } from '@nestjs/common';
import { AdviceController } from './advice.controller';
import { AdviceService } from './advice.service';

@Module({
  imports: [],
  controllers: [AdviceController],
  providers: [AdviceService],
})
export class AdviceModule {}
