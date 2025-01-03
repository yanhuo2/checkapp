import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceTypeController } from './advice-type.controller';
import { AdviceTypeService } from './advice-type.service';
import { AdviceType } from './entities/advice-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AdviceType])],
  controllers: [AdviceTypeController],
  providers: [AdviceTypeService],
  exports: [TypeOrmModule]
})
export class AdviceTypeModule {}
