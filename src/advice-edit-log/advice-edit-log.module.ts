import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceEditLogService } from './advice-edit-log.service';
import { AdviceEditLogController } from './advice-edit-log.controller';
import { AdviceEditLog } from './entities/advice-edit-log.entity';
import { AdviceModule } from '../advice/advice.module';
import { AdviceTypeModule } from '../advice-type/advice-type.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AdviceEditLog]),
    AdviceModule,
    AdviceTypeModule,
  ],
  controllers: [AdviceEditLogController],
  providers: [AdviceEditLogService],
  exports: [AdviceEditLogService],
})
export class AdviceEditLogModule {}
