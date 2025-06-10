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
  async getSurveyResponse(@Param('customerId') customerId: string) {
    try {
      // 尝试将customerId转换为数字
      const customerIdNum = parseInt(customerId, 10);
      
      // 如果不能转换为数字，保持原样传递给服务
      // 这样可以同时支持数字ID和身份证号码查询
      const idToUse = isNaN(customerIdNum) ? customerId : customerIdNum;
      
      console.log(`问卷请求: 传入的ID=${customerId}, 使用的ID=${idToUse}`);
      
      return await this.surveyResponseService.findByCustomerId(idToUse);
    } catch (error) {
      console.error(`获取问卷数据失败: ${error.message}`, error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new NotFoundException(`获取问卷数据失败: ${error.message}`);
    }
  }
} 