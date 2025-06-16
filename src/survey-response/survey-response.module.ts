import { Module } from '@nestjs/common';
import { SurveyResponseController } from './survey-response.controller';
import { SurveyResponseService } from './survey-response.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SurveyResponse } from './entities/survey-response.entity';
import { User } from '../user/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SurveyResponse, User])],
  controllers: [SurveyResponseController],
  providers: [SurveyResponseService],
  exports: [SurveyResponseService],
})
export class SurveyResponseModule {} 