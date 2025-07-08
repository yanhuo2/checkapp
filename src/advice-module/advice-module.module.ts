import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceModule } from './entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { AdviceModuleService } from './advice-module.service';
import { AdviceModuleController } from './advice-module.controller';
import { AdviceModuleRepository } from './entities/advice-module.repository';
import { AdviceModuleAdviceType } from '../advice-module-advice-type/entities/advice-module-advice-type.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([AdviceModule, AdviceType, AdviceModuleAdviceType]),
  ],
  providers: [AdviceModuleService, AdviceModuleRepository],
  controllers: [AdviceModuleController],
  exports: [AdviceModuleService],
})
export class AdviceModuleModule {}
