import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AiScriptRecord } from '../entities/ai-script-record.entity';
import { FollowupTaskDict } from '../entities/followup-task-dict.entity';
import { CreateAiScriptRecordDto } from '../dto/create-ai-script-record.dto';

/**
 * AI话术服务类
 */
@Injectable()
export class AiScriptService {
  constructor(
    @InjectRepository(AiScriptRecord)
    private readonly aiScriptRecordRepository: Repository<AiScriptRecord>,
    @InjectRepository(FollowupTaskDict)
    private readonly followupTaskDictRepository: Repository<FollowupTaskDict>,
  ) {}

  /**
   * 获取所有随访类型
   */
  async getFollowupTypes(): Promise<FollowupTaskDict[]> {
    return await this.followupTaskDictRepository.find({ 
      where: { isActive: true },
      order: { sortOrder: 'ASC' }
    });
  }

  /**
   * 根据客户ID获取历史随访话术记录
   */
  async getCustomerScripts(customerId: number): Promise<AiScriptRecord[]> {
    return await this.aiScriptRecordRepository.find({ where: { customerId } });
  }

  /**
   * 根据客户ID获取最新一条随访话术记录
   */
  async getLatestCustomerScript(customerId: number): Promise<AiScriptRecord | null> {
    return await this.aiScriptRecordRepository.findOne({ 
      where: { customerId },
      order: { createdAt: 'DESC' }
    });
  }

  /**
   * 创建AI话术记录
   */
  async create(createAiScriptRecordDto: CreateAiScriptRecordDto): Promise<AiScriptRecord> {
    const aiScriptRecord = this.aiScriptRecordRepository.create(createAiScriptRecordDto);
    return await this.aiScriptRecordRepository.save(aiScriptRecord);
  }

  /**
   * 获取所有AI话术记录
   */
  async findAll(): Promise<AiScriptRecord[]> {
    return await this.aiScriptRecordRepository.find();
  }

  /**
   * 根据ID获取AI话术记录
   */
  async findOne(id: number): Promise<AiScriptRecord> {
    return await this.aiScriptRecordRepository.findOne({ where: { id } });
  }

  /**
   * 根据客户ID查找AI话术记录
   */
  async findByCustomerId(customerId: number): Promise<AiScriptRecord[]> {
    return await this.aiScriptRecordRepository.find({ where: { customerId } });
  }
}
