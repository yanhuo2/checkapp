import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceModuleAdviceTypeController } from './advice-module-advice-type.controller';
import { AdviceModuleAdviceTypeService } from './advice-module-advice-type.service';
import { AdviceModuleAdviceType } from './entities/advice-module-advice-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AdviceModuleAdviceType])],
  controllers: [AdviceModuleAdviceTypeController],
  providers: [AdviceModuleAdviceTypeService],
})
export class AdviceModuleAdviceTypeModule {}
