import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LifestyleController } from './lifestyle.controller';
import { LifestyleService } from './lifestyle.service';
import { CustomerLifestyleDetail } from './entities/lifestyle.entity';
import { DictionaryModule } from '../dictionary/dictionary.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CustomerLifestyleDetail]),
    DictionaryModule,
  ],
  controllers: [LifestyleController],
  providers: [LifestyleService],
  exports: [LifestyleService],
})
export class LifestyleModule {} 