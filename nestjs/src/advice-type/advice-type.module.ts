import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceTypeController } from './advice-type.controller';
import { AdviceTypeService } from './advice-type.service';
import { AdviceType } from './entities/advice-type.entity';
import { AdviceTypeRepository } from './entities/advice-type.repository';

@Module({
  imports: [TypeOrmModule.forFeature([AdviceType])],
  controllers: [AdviceTypeController],
  providers: [AdviceTypeService, AdviceTypeRepository],
  exports: [AdviceTypeService],
})
export class AdviceTypeModule {}
