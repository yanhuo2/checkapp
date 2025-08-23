import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFollowupRecordDto } from './dto/create-followup-record.dto';
import { FollowupRecord } from './entities/followup-record.entity';

@Injectable()
export class FollowupRecordService {
  constructor(
    @InjectRepository(FollowupRecord)
    private followupRecordRepository: Repository<FollowupRecord>,
  ) {}

  /**
   * 创建随访记录
   * @param createFollowupRecordDto 创建随访记录的DTO
   * @returns 创建的随访记录
   */
  async create(createFollowupRecordDto: CreateFollowupRecordDto): Promise<FollowupRecord> {
    console.log('创建随访记录:', createFollowupRecordDto);
    
    const followupRecord = this.followupRecordRepository.create({
      taskId: createFollowupRecordDto.task_id,
      customerId: createFollowupRecordDto.customer_id,
      staffId: createFollowupRecordDto.staff_id,
      content: createFollowupRecordDto.content,
      contactMethod: createFollowupRecordDto.contact_method,
      contactResult: createFollowupRecordDto.contact_result,
      callDuration: createFollowupRecordDto.call_duration,
      customerCooperation: createFollowupRecordDto.customer_cooperation,
    });

    const savedRecord = await this.followupRecordRepository.save(followupRecord);
    console.log('随访记录创建成功:', savedRecord);
    
    return savedRecord;
  }

  /**
   * 根据客户ID获取随访记录
   * @param customerId 客户ID
   * @returns 随访记录列表
   */
  async findByCustomerId(customerId: number): Promise<FollowupRecord[]> {
    return this.followupRecordRepository.find({
      where: { customerId },
      order: { createTime: 'DESC' },
    });
  }

  /**
   * 根据任务ID获取随访记录
   * @param taskId 任务ID
   * @returns 随访记录列表
   */
  async findByTaskId(taskId: number): Promise<FollowupRecord[]> {
    return this.followupRecordRepository.find({
      where: { taskId },
      order: { createTime: 'DESC' },
    });
  }

  /**
   * 获取所有随访记录
   * @returns 随访记录列表
   */
  async findAll(): Promise<FollowupRecord[]> {
    return this.followupRecordRepository.find({
      order: { createTime: 'DESC' },
    });
  }
}
