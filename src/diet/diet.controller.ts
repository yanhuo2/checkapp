import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpException,
  HttpStatus,
  Delete,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { DietService } from './diet.service';

@ApiTags('diet-records')
@Controller('api/diet-records')
export class DietController {
  constructor(private readonly dietService: DietService) { }

  @Get('query')
  @ApiOperation({ summary: '查询饮食记录' })
  @ApiResponse({ status: 200, description: '返回饮食记录列表' })
  async queryRecords(
    @Query('customerId') customerId: string,
    @Query('start_date') startDate?: string,
    @Query('end_date') endDate?: string,
  ) {
    try {
      if (!customerId) {
        throw new HttpException(
          'Customer ID is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      const records = await this.dietService.queryRecords(
        +customerId,
        startDate,
        endDate,
      );

      return {
        records: records.map((record) => ({
          id: record.id,
          meal_type_id: record.meal_type_id,
          meal_type_name: (record as any).meal_type_name || record.meal_type?.name,
          description: record.description,
          calories: record.calories,
          record_time: record.record_time,
        })),
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to query diet records',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('submit')
  @ApiOperation({ summary: '提交饮食记录' })
  @ApiResponse({ status: 200, description: '提交成功' })
  async submitRecord(
    @Body()
    body: {
      customerId: number;
      meal_type_id: number;
      description: string;
      record_time: string;
      calories?: number;
    },
  ) {
    try {
      const { customerId, meal_type_id, description, record_time, calories } = body;

      if (!customerId || !meal_type_id || !description || !record_time) {
        throw new HttpException(
          'Missing required fields',
          HttpStatus.BAD_REQUEST,
        );
      }

      const result = await this.dietService.submitRecord(
        customerId,
        meal_type_id,
        description,
        record_time,
        calories,
      );

      return {
        code: 200,
        message: result.isUpdated ? '更新成功' : '提交成功',
        data: {
          record_id: result.id,
          isUpdated: result.isUpdated,
        },
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to submit diet record',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('calculate-calories')
  @ApiOperation({ summary: '计算饮食热量' })
  @ApiResponse({ status: 200, description: '返回热量计算结果' })
  async calculateCalories(@Body('description') description: string) {
    try {
      if (!description) {
        throw new HttpException(
          'Description is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      const result = await this.dietService.calculateCalories(description);

      return {
        code: 200,
        message: '计算成功',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to calculate calories',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('meal-types')
  @ApiOperation({ summary: '获取活跃的餐食类型列表' })
  @ApiResponse({ status: 200, description: '返回餐食类型列表' })
  async getMealTypes() {
    try {
      const mealTypes = await this.dietService.getActiveMealTypes();
      return {
        code: 200,
        message: '获取成功',
        data: mealTypes,
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to get meal types',
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete('delete/:id')
  @ApiOperation({ summary: '删除饮食记录' })
  @ApiResponse({ status: 200, description: '删除成功' })
  @ApiResponse({ status: 404, description: '记录不存在' })
  @ApiResponse({ status: 500, description: '服务器错误' })
  async deleteRecord(@Param('id') id: string) {
    try {
      await this.dietService.deleteRecord(+id);

      return {
        code: 200,
        message: '删除成功',
        data: null,
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to delete diet record',
        error instanceof HttpException
          ? error.getStatus()
          : HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
