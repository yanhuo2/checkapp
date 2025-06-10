import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { SurveyResponseService } from './survey-response.service';

@Controller('survey-response')
export class SurveyResponseController {
  constructor(private readonly surveyResponseService: SurveyResponseService) {}

  /**
   * 根据客户ID获取问卷详情
   * @param customerId 客户ID（从customer表）
   * @returns 包含问卷题目和用户回答的完整数据
   */
  @Get(':customerId')
  async getSurveyResponse(@Param('customerId') customerId: number) {
    try {
      return await this.surveyResponseService.findByCustomerId(customerId);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException('获取问卷数据失败');
    }
  }
} 