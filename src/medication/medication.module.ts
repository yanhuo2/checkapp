import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MedicationController } from './medication.controller';
import { MedicationService } from './medication.service';
import { CustomerMedication } from './entities/medication.entity';
import { DictionaryModule } from '../dictionary/dictionary.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CustomerMedication]),
    DictionaryModule,
  ],
  controllers: [MedicationController],
  providers: [MedicationService],
  exports: [MedicationService],
})
export class MedicationModule {}