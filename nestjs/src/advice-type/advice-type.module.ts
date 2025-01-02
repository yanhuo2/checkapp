import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdviceTypeController } from './advice-type.controller';
import { AdviceTypeService } from './advice-type.service';
import { AdviceTypeEntity } from './entities/advice-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AdviceTypeEntity])],
  controllers: [AdviceTypeController],
  providers: [AdviceTypeService],
})
export class AdviceTypeModule {}
