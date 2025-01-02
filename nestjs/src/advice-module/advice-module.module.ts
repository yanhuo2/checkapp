import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceModule } from './entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { AdviceModuleService } from './advice-module.service';
import { AdviceModuleController } from './advice-module.controller';

@Module({
  imports: [TypeOrmModule.forFeature([AdviceModule, AdviceType])],
  providers: [AdviceModuleService],
  controllers: [AdviceModuleController],
  exports: [AdviceModuleService],
})
export class AdviceModuleModule {}
