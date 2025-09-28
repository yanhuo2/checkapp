import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiScriptRecord } from '../entities/ai-script-record.entity';

/**
 * 转换结果接口
 */
export interface ConversionResult {
  totalProcessed: number;
  convertedCount: number;
  skippedCount: number;
  errorCount: number;
  details: ConversionDetail[];
}

/**
 * 转换详情接口
 */
export interface ConversionDetail {
  id: number;
  status: 'converted' | 'skipped' | 'error';
  originalLength: number;
  convertedLength: number;
  error?: string;
}

/**
 * AI话术内容格式转换服务
 * 用于将Markdown格式的内容转换为HTML格式
 */
@Injectable()
export class ContentFormatConversionService {
  private readonly logger = new Logger(ContentFormatConversionService.name);

  constructor(
    @InjectRepository(AiScriptRecord)
    private readonly aiScriptRecordRepository: Repository<AiScriptRecord>,
  ) {}

  /**
   * 将Markdown格式的话术内容转换为HTML格式
   * @param limit 处理记录数量，默认5条
   * @returns 转换结果
   */
  async convertMarkdownToHtml(limit: number = 5): Promise<ConversionResult> {
    this.logger.log(`开始转换AI话术内容格式，处理数量: ${limit}`);

    const result: ConversionResult = {
      totalProcessed: 0,
      convertedCount: 0,
      skippedCount: 0,
      errorCount: 0,
      details: [],
    };

    try {
      // 查询指定数量的记录
      const records = await this.aiScriptRecordRepository.find({
        take: limit,
        order: { id: 'ASC' },
      });

      this.logger.log(`查询到 ${records.length} 条记录`);
      result.totalProcessed = records.length;

      // 逐条处理记录
      for (const record of records) {
        const detail: ConversionDetail = {
          id: record.id,
          status: 'error',
          originalLength: record.generatedContent?.length || 0,
          convertedLength: 0,
        };

        try {
          const originalContent = record.generatedContent || '';
          
          // 判断是否为HTML格式
          if (this.isHtmlFormat(originalContent)) {
            detail.status = 'skipped';
            detail.convertedLength = originalContent.length;
            result.skippedCount++;
            this.logger.log(`记录ID ${record.id} 已是HTML格式，跳过处理`);
          } else {
            // 执行转换
            const convertedContent = this.convertContent(originalContent);
            
            // 更新数据库
            await this.aiScriptRecordRepository.update(record.id, {
              generatedContent: convertedContent,
            });

            detail.status = 'converted';
            detail.convertedLength = convertedContent.length;
            result.convertedCount++;
            this.logger.log(`记录ID ${record.id} 转换完成，原长度: ${originalContent.length}, 新长度: ${convertedContent.length}`);
          }
        } catch (error) {
          detail.status = 'error';
          detail.error = error.message;
          result.errorCount++;
          this.logger.error(`记录ID ${record.id} 转换失败:`, error);
        }

        result.details.push(detail);
      }

      this.logger.log(`转换完成 - 总处理: ${result.totalProcessed}, 转换: ${result.convertedCount}, 跳过: ${result.skippedCount}, 错误: ${result.errorCount}`);
      
    } catch (error) {
      this.logger.error('转换过程发生错误:', error);
      throw error;
    }

    return result;
  }

  /**
   * 判断内容是否为HTML格式
   * @param content 内容文本
   * @returns 是否为HTML格式
   */
  private isHtmlFormat(content: string): boolean {
    if (!content) return false;
    
    const str = String(content).trim();
    // 使用正则表达式检测HTML标签
    const looksLikeHtml = /<[a-z][\s\S]*?>/i.test(str);
    
    return looksLikeHtml;
  }

  /**
   * 执行内容转换（将\n替换为<br>）
   * @param content 原始内容
   * @returns 转换后的内容
   */
  private convertContent(content: string): string {
    if (!content) return '';
    
    const str = String(content);
    // 将换行符替换为<br>标签
    return str.replace(/\n/g, '<br>');
  }

  /**
   * 获取需要转换的记录统计信息
   * @returns 统计信息
   */
  async getConversionStatistics(): Promise<{
    totalRecords: number;
    htmlFormatRecords: number;
    markdownFormatRecords: number;
  }> {
    const totalRecords = await this.aiScriptRecordRepository.count();
    
    // 查询所有记录来统计格式
    const allRecords = await this.aiScriptRecordRepository.find({
      select: ['id', 'generatedContent'],
    });

    let htmlFormatRecords = 0;
    let markdownFormatRecords = 0;

    for (const record of allRecords) {
      if (this.isHtmlFormat(record.generatedContent)) {
        htmlFormatRecords++;
      } else {
        markdownFormatRecords++;
      }
    }

    return {
      totalRecords,
      htmlFormatRecords,
      markdownFormatRecords,
    };
  }
}
