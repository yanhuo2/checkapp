import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { SurveyResponseService } from './survey-response.service';

@Controller('survey-response')
export class SurveyResponseController {
  constructor(private readonly surveyResponseService: SurveyResponseService) {}

  @Get(':userId')
  async getSurveyResponse(@Param('userId') userId: number) {
    const response = await this.surveyResponseService.findByUserId(userId);
    if (!response) {
      throw new NotFoundException('未找到该用户的问卷信息');
    }
    return response;
  }
} 