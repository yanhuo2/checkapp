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
      baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    });
    // 记录 OpenAI 包的版本
    try {
      const packageJson = require('openai/package.json');
      this.logger.log(`Using OpenAI package version: ${packageJson.version}`);
    } catch (error) {
      this.logger.warn('Unable to determine OpenAI package version');
    }
  }

  async queryRecords(
    phone: string,
    startDate?: string,
    endDate?: string,
  ): Promise<DietRecord[]> {
    try {
      let query = `
        SELECT 
          record.id,
          record.Customer_ID,
          record.meal_type_id,
          mt.name as meal_type_name,
          record.description,
          record.calories,
          DATE_FORMAT(record.record_time, '%Y-%m-%d %H:%i:%s') as record_time,
          record.created_at,
          record.updated_at
        FROM 
          Diet_Record record
        JOIN 
          Customer c ON record.Customer_ID = c.ID
        JOIN 
          Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN 
          Meal_Type mt ON record.meal_type_id = mt.id
        WHERE 
          cp.Phone = ?
      `;

      const params = [phone];

      if (startDate && endDate) {
        query += ` AND DATE(record.record_time) BETWEEN ? AND ?`;
        params.push(startDate, endDate);
      }

      query += ` ORDER BY record.record_time DESC`;

      const records = await this.dietRecordRepository.query(query, params);

      return records;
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
      const mealType = await this.mealTypeRepository.findOneBy({
        id: meal_type_id,
      });
      if (!mealType) {
        this.logger.error(`Meal type with ID ${meal_type_id} not found`);
        throw new HttpException('Invalid meal type', HttpStatus.BAD_REQUEST);
      }

      // 2. 通过手机号查询客户ID
      const customerQuery = `
        SELECT c.ID as customer_id 
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
        LIMIT 1
      `;
      const customerResult = await this.dietRecordRepository.query(
        customerQuery,
        [phone],
      );
      if (!customerResult || customerResult.length === 0) {
        this.logger.error(`Customer with phone ${phone} not found`);
        throw new HttpException('Customer not found', HttpStatus.BAD_REQUEST);
      }
      
      const customerId = customerResult[0].customer_id;

      // 3. 检查是否已存在同日期同餐食类型的记录
      const recordDate = new Date(record_time);

      // 使用SQL的DATE函数确保只比较日期部分，避免时区问题
      const existingRecordQuery = `
        SELECT record.* 
        FROM Diet_Record record
        JOIN Customer c ON record.Customer_ID = c.ID
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
        AND record.meal_type_id = ?
        AND DATE(record.record_time) = ?
        LIMIT 1
      `;
      
      const existingRecordResult = await this.dietRecordRepository.query(
        existingRecordQuery,
        [phone, meal_type_id, recordDate.toISOString().split('T')[0]],
      );
      
      const existingRecord = existingRecordResult.length > 0 ? existingRecordResult[0] : null;

      if (existingRecord) {
        // 更新现有记录
        this.logger.log(
          `Updating existing diet record (id: ${existingRecord.id}) for phone ${phone} and meal type ${meal_type_id}`,
        );

        const updateQuery = `
          UPDATE Diet_Record 
          SET description = ?, 
              calories = ?, 
              record_time = ?,
              updated_at = NOW()
          WHERE id = ?
        `;
        
        await this.dietRecordRepository.query(
          updateQuery,
          [
            description, 
            calories || existingRecord.calories, 
            new Date(record_time),
            existingRecord.id
          ]
        );
        
        // 查询更新后的记录
        const updatedRecord = await this.dietRecordRepository.findOneBy({
          id: existingRecord.id,
        });

        return {
          ...updatedRecord,
          isUpdated: true,
        };
      } else {
        // 创建新记录
        this.logger.debug('Inserting new diet record with data:', {
          customerId,
          meal_type_id,
          description,
          record_time,
          calories,
        });

        const insertQuery = `
          INSERT INTO Diet_Record (
            Customer_ID,
            meal_type_id,
            description,
            record_time,
            calories
          ) VALUES (?, ?, ?, ?, ?)
        `;
        
        const insertResult = await this.dietRecordRepository.query(
          insertQuery,
          [
            customerId,
            meal_type_id,
            description,
            new Date(record_time),
            calories || null
          ]
        );
        
        // 查询新插入的记录
        const newRecord = await this.dietRecordRepository.findOneBy({
          id: insertResult.insertId,
        });

        return {
          ...newRecord,
          isUpdated: false,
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
        calories,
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
          await this.mealTypeRepository.save(
            this.mealTypeRepository.create(type),
          );
        }
        this.logger.log('Meal types initialized successfully');
      }
    } catch (error) {
      this.logger.error(`Error initializing meal types: ${error.message}`);
      throw error;
    }
  }

  async calculateCalories(
    description: string,
  ): Promise<{ content: string; total: number }> {
    try {
      const systemPrompt = this.configService.get<string>('CALORIE_PROMPT');

      if (!systemPrompt) {
        this.logger.error(
          'CALORIE_PROMPT is not configured in environment variables',
        );
        throw new Error('System prompt is not configured');
      }

      this.logger.debug('System prompt type:', typeof systemPrompt);
      this.logger.debug('System prompt length:', systemPrompt.length);
      this.logger.debug(
        'System prompt first 100 chars:',
        systemPrompt.substring(0, 100),
      );

      this.logger.debug('Sending request to AI with prompt:', {
        model: 'qwen-plus',
        temperature: 0.1,
        systemPromptType: typeof systemPrompt,
        systemPromptLength: systemPrompt.length,
        userPrompt: description,
      });

      this.logger.debug('OpenAI client configuration:', {
        baseURL: this.openai.baseURL,
      });

      // 确保 messages 数组中的内容是字符串类型
      const messages = [
        { role: 'system' as const, content: String(systemPrompt) },
        { role: 'user' as const, content: String(description) },
      ];

      this.logger.debug('Request messages:', JSON.stringify(messages, null, 2));

      const response = await this.openai.chat.completions.create({
        model: 'qwen-plus',
        temperature: 0.1,
        messages: messages,
      });

      this.logger.debug(
        'Complete AI response:',
        JSON.stringify(response, null, 2),
      );
      this.logger.debug('Response type:', typeof response);
      this.logger.debug('Response structure:', Object.keys(response));

      let result = response.choices[0].message.content;
      this.logger.debug('Raw AI response content:', result);

      // 预处理响应，处理各种可能的格式问题
      try {
        // 1. 清理和标准化 JSON 字符串
        // 先检查是否有外部包裹的反引号或其他代码块标记
        result = result
          .replace(/^```json\s*|\s*```$/g, '') // 移除可能的代码块标记
          .replace(/^`|`$/g, '') // 移除可能的单反引号
          .trim(); // 移除首尾空格

        // 尝试检测并提取JSON部分（如果结果中包含大段非JSON文本）
        const jsonMatch = result.match(/(\{[\s\S]*\})/);
        if (jsonMatch) {
          result = jsonMatch[1];
        }

        // 处理转义反斜杠问题 - 将基础清理移到这里
        // 观察到AI返回的结果中含有过多的转义字符，需要先清理这些字符
        result = result
          .replace(/\\\\"/g, '\\"') // 将\\\" 替换为 \"
          .replace(/\\\\n/g, '\\n') // 将\\n 替换为 \n
          .replace(/\\\\/g, '\\') // 将\\ 替换为 \
          .replace(/\\\n/g, '\\n') // 处理 \换行 的情况
          .replace(/[\n\r]+/g, '') // 移除实际的换行符
          .replace(/\s+/g, ' ') // 规范化空格
          .trim(); // 移除首尾空格

        this.logger.debug('Cleaned result:', result);

        // 2. 尝试解析 JSON
        let parsedResult;
        try {
          // 特殊情况处理：如果结果以{\"开头，很可能是字符串内的转义有问题
          if (result.startsWith('{\\"')) {
            // 尝试将整个字符串作为JavaScript字符串字面量求值
            const resultStr = `"${result.replace(/"/g, '\\"')}"`;
            try {
              // 先将JavaScript转义字符串解析成标准字符串
              const unescapedResult = eval(resultStr);
              parsedResult = JSON.parse(unescapedResult);
              this.logger.debug('Successfully parsed after unescape');
            } catch (evalError) {
              this.logger.debug('Eval unescape failed:', evalError.message);
              // 继续尝试直接替换问题字符
              result = result
                .replace(/\\"/g, '"') // 将\" 替换为 "
                .replace(/^{\\/, '{') // 修复开头处的问题
                .replace(/\\}$/, '}'); // 修复结尾处的问题
              parsedResult = JSON.parse(result);
            }
          } else {
            // 正常尝试解析
            parsedResult = JSON.parse(result);
          }
        } catch (e) {
          // 如果解析失败，尝试修复常见的 JSON 格式问题
          this.logger.debug('First JSON parse attempt failed:', e.message);

          // 尝试更彻底地删除转义字符
          result = result.replace(/\\/g, ''); // 直接删除所有反斜杠
          try {
            // 尝试修复缺失引号的情况
            result = result
              .replace(/([{,]\s*)(\w+)(\s*:)/g, '$1"$2"$3') // 修复未加引号的键名
              .replace(/'/g, '"') // 替换单引号为双引号
              .replace(/,\s*}/g, '}') // 移除对象末尾多余的逗号
              .replace(/,\s*]/g, ']'); // 移除数组末尾多余的逗号

            this.logger.debug('Fixed result:', result);
            parsedResult = JSON.parse(result);
          } catch (e2) {
            // 如果修复后仍然无法解析，尝试更激进的方法
            this.logger.debug('Second JSON parse attempt failed:', e2.message);

            // 尝试手动构造对象
            try {
              // 使用正则表达式提取关键信息
              const contentMatch = result.match(/content["\s]*:[\s"]*([^"]*)/i);
              const totalMatch = result.match(/total["\s]*:[\s"]*(\d+)/i);

              if (contentMatch && totalMatch) {
                parsedResult = {
                  content: contentMatch[1],
                  total: parseInt(totalMatch[1], 10),
                };
                this.logger.debug('Manually constructed result:', parsedResult);
              } else {
                throw new Error('Could not extract content and total values');
              }
            } catch (e3) {
              this.logger.error('All JSON parse attempts failed');
              throw e3;
            }
          }
        }

        // 3. 验证数据格式
        if (
          !parsedResult.hasOwnProperty('content') ||
          !parsedResult.hasOwnProperty('total')
        ) {
          throw new Error(
            'AI response missing required fields (content or total)',
          );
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
          .replace(/\\+n/g, '\\n') // 修复多个反斜杠
          .replace(/(?<!\\)\\(?!n)/g, '') // 移除非转义用途的单个反斜杠
          .replace(/\n/g, '\\n') // 替换实际换行符
          .trim();

        this.logger.debug('Final parsed result:', parsedResult);
        return parsedResult;
      } catch (parseError) {
        this.logger.error('Error parsing AI response:', parseError);
        this.logger.error('Raw AI response:', result);
        throw new Error(
          `Invalid response format from AI: ${parseError.message}`,
        );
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
        order: { id: 'ASC' },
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
      this.logger.error(
        `Error deleting diet record (id: ${id}):`,
        error.message,
      );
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
