import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFollowupRecordDto } from './dto/create-followup-record.dto';
import { UpdateFollowupRecordDto } from './dto/update-followup-record.dto';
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

  /**
   * 根据ID获取单个随访记录
   * @param id 记录ID
   * @returns 随访记录
   */
  async findOne(id: number): Promise<FollowupRecord> {
    const record = await this.followupRecordRepository.findOne({
      where: { id },
    });
    
    if (!record) {
      throw new NotFoundException(`随访记录 ID ${id} 不存在`);
    }
    
    return record;
  }

  /**
   * 更新随访记录
   * @param id 记录ID
   * @param updateFollowupRecordDto 更新数据
   * @returns 更新后的随访记录
   */
  async update(id: number, updateFollowupRecordDto: UpdateFollowupRecordDto): Promise<FollowupRecord> {
    console.log('更新随访记录:', id, updateFollowupRecordDto);
    
    // 先检查记录是否存在
    await this.findOne(id);
    
    // 构建更新数据
    const updateData: Partial<FollowupRecord> = {};
    
    if (updateFollowupRecordDto.task_id !== undefined) {
      updateData.taskId = updateFollowupRecordDto.task_id;
    }
    if (updateFollowupRecordDto.customer_id !== undefined) {
      updateData.customerId = updateFollowupRecordDto.customer_id;
    }
    if (updateFollowupRecordDto.staff_id !== undefined) {
      updateData.staffId = updateFollowupRecordDto.staff_id;
    }
    if (updateFollowupRecordDto.content !== undefined) {
      updateData.content = updateFollowupRecordDto.content;
    }
    if (updateFollowupRecordDto.contact_method !== undefined) {
      updateData.contactMethod = updateFollowupRecordDto.contact_method;
    }
    if (updateFollowupRecordDto.contact_result !== undefined) {
      updateData.contactResult = updateFollowupRecordDto.contact_result;
    }
    if (updateFollowupRecordDto.call_duration !== undefined) {
      updateData.callDuration = updateFollowupRecordDto.call_duration;
    }
    if (updateFollowupRecordDto.customer_cooperation !== undefined) {
      updateData.customerCooperation = updateFollowupRecordDto.customer_cooperation;
    }
    
    // 更新记录
    await this.followupRecordRepository.update(id, updateData);
    
    // 返回更新后的记录
    const updatedRecord = await this.findOne(id);
    console.log('随访记录更新成功:', updatedRecord);
    
    return updatedRecord;
  }
}
