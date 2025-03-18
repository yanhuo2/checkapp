import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { DietRecord } from './entities/diet-record.entity';
import { MealType } from './entities/meal-type.entity';
import { OpenAI } from 'openai';
import { ConfigService } from '@nestjs/config';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';

@Injectable()
export class DietService {
  private readonly logger = new Logger(DietService.name);
  private openai: OpenAI;

  constructor(
    @InjectRepository(DietRecord)
    private readonly dietRecordRepository: Repository<DietRecord>,
    @InjectRepository(MealType)
    private readonly mealTypeRepository: Repository<MealType>,
    @InjectRepository(CheckinRecord)
    private readonly checkinRecordRepository: Repository<CheckinRecord>,
    private readonly configService: ConfigService,
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('DASHSCOPE_API_KEY'),
      baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1"
    });
    // 记录 OpenAI 包的版本
    try {
      const packageJson = require('openai/package.json');
      this.logger.log(`Using OpenAI package version: ${packageJson.version}`);
    } catch (error) {
      this.logger.warn('Unable to determine OpenAI package version');
    }
  }

  async queryRecords(phone: string, startDate?: string, endDate?: string): Promise<DietRecord[]> {
    try {
      const queryBuilder = this.dietRecordRepository
        .createQueryBuilder('record')
        .leftJoinAndSelect('record.meal_type', 'meal_type')
        .where('record.phone = :phone', { phone });

      if (startDate && endDate) {
        queryBuilder.andWhere('record.record_time BETWEEN :startDate AND :endDate', {
          startDate: `${startDate} 00:00:00`,
          endDate: `${endDate} 23:59:59`,
        });
      }

      queryBuilder.orderBy('record.record_time', 'DESC');

      const records = await queryBuilder.getMany();

      return records.map(record => ({
        ...record,
        meal_type_name: record.meal_type?.name,
      }));
    } catch (error) {
      this.logger.error(`Error querying diet records: ${error.message}`);
      throw error;
    }
  }

  async submitRecord(
    phone: string,
    meal_type_id: number,
    description: string,
    record_time: string,
    calories?: number,
  ): Promise<any> {
    try {
      // 1. 验证餐食类型是否存在
      const mealType = await this.mealTypeRepository.findOneBy({ id: meal_type_id });
      if (!mealType) {
        this.logger.error(`Meal type with ID ${meal_type_id} not found`);
        throw new HttpException('Invalid meal type', HttpStatus.BAD_REQUEST);
      }

      // 2. 验证客户是否存在
      const customerQuery = `SELECT customer_id FROM Customer WHERE phone = ? LIMIT 1`;
      const customerResult = await this.dietRecordRepository.query(customerQuery, [phone]);
      if (!customerResult || customerResult.length === 0) {
        this.logger.error(`Customer with phone ${phone} not found`);
        throw new HttpException('Customer not found', HttpStatus.BAD_REQUEST);
      }

      // 3. 检查是否已存在同日期同餐食类型的记录
      const recordDate = new Date(record_time);
      const startOfDay = new Date(recordDate.getFullYear(), recordDate.getMonth(), recordDate.getDate(), 0, 0, 0);
      const endOfDay = new Date(recordDate.getFullYear(), recordDate.getMonth(), recordDate.getDate(), 23, 59, 59);
      
      const existingRecord = await this.dietRecordRepository
        .createQueryBuilder('record')
        .where('record.phone = :phone', { phone })
        .andWhere('record.meal_type_id = :mealTypeId', { mealTypeId: meal_type_id })
        .andWhere('record.record_time BETWEEN :startOfDay AND :endOfDay', { 
          startOfDay: startOfDay.toISOString(),
          endOfDay: endOfDay.toISOString()
        })
        .getOne();

      if (existingRecord) {
        // 更新现有记录
        this.logger.log(`Updating existing diet record (id: ${existingRecord.id}) for phone ${phone} and meal type ${meal_type_id}`);
        
        existingRecord.description = description;
        existingRecord.calories = calories || existingRecord.calories;
        existingRecord.record_time = new Date(record_time);
        
        const updatedRecord = await this.dietRecordRepository.save(existingRecord);
        return {
          ...updatedRecord,
          isUpdated: true
        };
      } else {
        // 创建新记录
        this.logger.debug('Inserting new diet record with data:', {
          phone,
          meal_type_id,
          description,
          record_time,
          calories
        });

        const dietRecord = await this.dietRecordRepository.create({
          phone,
          meal_type_id,
          description,
          record_time: new Date(record_time),
          calories: calories || null
        });
        const savedDietRecord = await this.dietRecordRepository.save(dietRecord);
        
        return {
          ...savedDietRecord,
          isUpdated: false
        };
      }
    } catch (error) {
      this.logger.error('Error in submitRecord:', {
        error: error.message,
        stack: error.stack,
        phone,
        meal_type_id,
        description: description.substring(0, 100), // 只记录前100个字符
        record_time,
        calories
      });

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        `Failed to submit diet record: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  // 初始化餐食类型
  async initializeMealTypes() {
    try {
      const existingTypes = await this.mealTypeRepository.find();
      if (existingTypes.length === 0) {
        const defaultTypes = [
          { name: '早餐', description: '早上6:00-9:00的餐食' },
          { name: '中餐', description: '中午11:00-14:00的餐食' },
          { name: '晚餐', description: '晚上17:00-20:00的餐食' },
          { name: '加餐', description: '其他时间的餐食' },
        ];

        for (const type of defaultTypes) {
          await this.mealTypeRepository.save(this.mealTypeRepository.create(type));
        }
        this.logger.log('Meal types initialized successfully');
      }
    } catch (error) {
      this.logger.error(`Error initializing meal types: ${error.message}`);
      throw error;
    }
  }

  async calculateCalories(description: string): Promise<{ content: string; total: number }> {
    try {
      const systemPrompt = this.configService.get<string>('CALORIE_PROMPT');
      
      if (!systemPrompt) {
        this.logger.error('CALORIE_PROMPT is not configured in environment variables');
        throw new Error('System prompt is not configured');
      }

      this.logger.debug('System prompt type:', typeof systemPrompt);
      this.logger.debug('System prompt length:', systemPrompt.length);
      this.logger.debug('System prompt first 100 chars:', systemPrompt.substring(0, 100));
      
      this.logger.debug('Sending request to AI with prompt:', {
        model: "qwen-plus",
        temperature: 0.1,
        systemPromptType: typeof systemPrompt,
        systemPromptLength: systemPrompt.length,
        userPrompt: description
      });

      this.logger.debug('OpenAI client configuration:', {
        baseURL: this.openai.baseURL
      });

      // 确保 messages 数组中的内容是字符串类型
      const messages = [
        { role: 'system' as const, content: String(systemPrompt) },
        { role: 'user' as const, content: String(description) }
      ];

      this.logger.debug('Request messages:', JSON.stringify(messages, null, 2));

      const response = await this.openai.chat.completions.create({
        model: "qwen-plus",
        temperature: 0.1,
        messages: messages
      });

      this.logger.debug('Complete AI response:', JSON.stringify(response, null, 2));
      this.logger.debug('Response type:', typeof response);
      this.logger.debug('Response structure:', Object.keys(response));

      let result = response.choices[0].message.content;
      this.logger.debug('Raw AI response content:', result);

      // 预处理响应，处理各种可能的格式问题
      try {
        // 1. 清理和标准化 JSON 字符串
        result = result.replace(/\\{3,}/g, '\\n')      // 处理多个反斜杠的情况
                      .replace(/\\{2}(?!n)/g, '\\')    // 处理双反斜杠（不在 \n 前面）
                      .replace(/\\\n/g, '\\n')         // 处理 \换行 的情况
                      .replace(/[\n\r]+/g, '')         // 移除实际的换行符
                      .replace(/\s+/g, ' ')            // 规范化空格
                      .trim();                         // 移除首尾空格

        this.logger.debug('Cleaned result:', result);

        // 2. 尝试解析 JSON
        let parsedResult;
        try {
          parsedResult = JSON.parse(result);
        } catch (e) {
          // 如果解析失败，尝试修复常见的 JSON 格式问题
          result = result.replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3')  // 修复未加引号的键名
                        .replace(/'/g, '"')                              // 替换单引号为双引号
                        .replace(/\\/g, '\\\\')                          // 确保反斜杠被正确转义
                        .replace(/\\\\/g, '\\')                          // 修复可能的过度转义
                        .replace(/\\n/g, '\\\\n');                       // 确保换行符被正确转义
          
          this.logger.debug('Fixed result:', result);
          parsedResult = JSON.parse(result);
        }

        // 3. 验证数据格式
        if (!parsedResult.hasOwnProperty('content') || !parsedResult.hasOwnProperty('total')) {
          throw new Error('AI response missing required fields (content or total)');
        }

        if (typeof parsedResult.content !== 'string') {
          throw new Error('content field must be a string');
        }

        if (typeof parsedResult.total !== 'number') {
          // 尝试将字符串转换为数字
          const numericTotal = Number(parsedResult.total);
          if (isNaN(numericTotal)) {
            throw new Error('total field must be a number');
          }
          parsedResult.total = numericTotal;
        }

        // 4. 标准化 content 中的换行符
        parsedResult.content = parsedResult.content
          .replace(/\\+n/g, '\\n')           // 修复多个反斜杠
          .replace(/(?<!\\)\\(?!n)/g, '')    // 移除非转义用途的单个反斜杠
          .replace(/\n/g, '\\n')             // 替换实际换行符
          .trim();

        this.logger.debug('Final parsed result:', parsedResult);
        return parsedResult;
      } catch (parseError) {
        this.logger.error('Error parsing AI response:', parseError);
        this.logger.error('Raw AI response:', result);
        throw new Error(`Invalid response format from AI: ${parseError.message}`);
      }
    } catch (error) {
      this.logger.error('Error calculating calories:', error);
      throw error;
    }
  }

  // 获取活跃的餐食类型列表
  async getActiveMealTypes(): Promise<MealType[]> {
    try {
      return await this.mealTypeRepository.find({
        where: { is_active: true },
        order: { id: 'ASC' }
      });
    } catch (error) {
      this.logger.error(`Error getting active meal types: ${error.message}`);
      throw new HttpException(
        'Failed to get meal types',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async deleteRecord(id: number): Promise<void> {
    try {
      const record = await this.dietRecordRepository.findOneBy({ id });
      
      if (!record) {
        throw new HttpException('Diet record not found', HttpStatus.NOT_FOUND);
      }
      
      this.logger.log(`Deleting diet record with ID: ${id}`);
      await this.dietRecordRepository.remove(record);
    } catch (error) {
      this.logger.error(`Error deleting diet record (id: ${id}):`, error.message);
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        `Failed to delete diet record: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
} 