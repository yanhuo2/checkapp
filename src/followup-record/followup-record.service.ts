import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateFollowupRecordDto } from './dto/create-followup-record.dto';
import { UpdateFollowupRecordDto } from './dto/update-followup-record.dto';
import { UploadFilesDto } from './dto/upload-files.dto';
import { FollowupRecord } from './entities/followup-record.entity';
import { FollowupRecordFile } from './entities/followup-record-file.entity';
import { TelRecord } from './entities/tel-record.entity';
import { Customer } from '../customer/entities/customer.entity';
import { FollowupTask } from '../followup-task/entities/followup-task.entity';
import { RecordingResponseDto } from './dto/recording-response.dto';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class FollowupRecordService {
  constructor(
    @InjectRepository(FollowupRecord)
    private followupRecordRepository: Repository<FollowupRecord>,
    @InjectRepository(FollowupRecordFile)
    private followupRecordFileRepository: Repository<FollowupRecordFile>,
    @InjectRepository(TelRecord)
    private telRecordRepository: Repository<TelRecord>,
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(FollowupTask)
    private followupTaskRepository: Repository<FollowupTask>,
  ) {}

  /**
   * 创建随访记录
   * @param createFollowupRecordDto 创建随访记录的DTO
   * @returns 创建的随访记录
   */
  async create(createFollowupRecordDto: CreateFollowupRecordDto): Promise<FollowupRecord> {
    console.log('创建随访记录:', createFollowupRecordDto);
    
    // 如果随访内容为空或只包含空白字符，设置为默认值
    const content = createFollowupRecordDto.content?.trim() || '无特殊记录';
    
    const followupRecord = this.followupRecordRepository.create({
      taskId: createFollowupRecordDto.task_id,
      customerId: createFollowupRecordDto.customer_id,
      staffId: createFollowupRecordDto.staff_id,
      content: content,
      contactMethod: createFollowupRecordDto.contact_method,
      contactResult: createFollowupRecordDto.contact_result,
      callDuration: createFollowupRecordDto.call_duration,
      customerCooperation: createFollowupRecordDto.customer_cooperation,
      hasRecording: createFollowupRecordDto.has_recording,
      recordingId: createFollowupRecordDto.recording_id,
      sessionId: createFollowupRecordDto.session_id,
      paymentMethod: createFollowupRecordDto.payment_method,
      amount: createFollowupRecordDto.amount,
    });

    const savedRecord = await this.followupRecordRepository.save(followupRecord);
    console.log('随访记录创建成功:', savedRecord);
    
    // 如果用户手动提交了记录，删除该任务的"未提交随访记录"
    await this.deleteUnsubmittedRecordIfExists(createFollowupRecordDto.task_id, savedRecord.id);
    
    // 检查这是否是该任务的首次随访记录，如果是则自动更新任务负责人
    await this.updateTaskStaffIfFirstRecord(createFollowupRecordDto.task_id, createFollowupRecordDto.staff_id);
    
    return savedRecord;
  }

  /**
   * 删除该任务的"未提交随访记录"（如果存在）
   * @param taskId 任务ID
   * @param currentRecordId 当前创建的记录ID（避免删除自己）
   */
  private async deleteUnsubmittedRecordIfExists(taskId: number, currentRecordId: number): Promise<void> {
    try {
      // 查找该任务的"未提交随访记录"
      const unsubmittedRecords = await this.followupRecordRepository.find({
        where: {
          taskId,
          content: '未提交随访记录',
        }
      });

      // 删除所有"未提交随访记录"（排除当前记录）
      for (const record of unsubmittedRecords) {
        if (record.id !== currentRecordId) {
          await this.followupRecordRepository.delete(record.id);
          console.log(`✅ 已删除任务 ${taskId} 的"未提交随访记录" (ID: ${record.id})`);
        }
      }
    } catch (error) {
      // 记录错误但不影响随访记录的创建
      console.error('删除"未提交随访记录"失败:', error);
    }
  }

  /**
   * 如果是首次随访记录，自动更新任务负责人
   * @param taskId 任务ID
   * @param staffId 执行人员ID
   */
  private async updateTaskStaffIfFirstRecord(taskId: number, staffId: number): Promise<void> {
    try {
      // 检查该任务是否已有其他随访记录
      const existingRecordsCount = await this.followupRecordRepository.count({
        where: { taskId }
      });

      // 如果这是该任务的第一条记录，则更新任务负责人
      if (existingRecordsCount === 1) {
        const task = await this.followupTaskRepository.findOne({
          where: { id: taskId }
        });

        if (task) {
          console.log(`首次提交随访记录，更新任务 ${taskId} 负责人从 ${task.staff_id} 到 ${staffId}`);
          
          await this.followupTaskRepository.update(taskId, {
            staff_id: staffId
          });

          console.log(`任务负责人更新成功: 任务 ${taskId} 现在的负责人是 ${staffId}`);
        }
      }
    } catch (error) {
      // 记录错误但不影响随访记录的创建
      console.error('更新任务负责人失败:', error);
    }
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
    if (updateFollowupRecordDto.has_recording !== undefined) {
      updateData.hasRecording = updateFollowupRecordDto.has_recording;
    }
    if (updateFollowupRecordDto.recording_id !== undefined) {
      updateData.recordingId = updateFollowupRecordDto.recording_id;
    }
    if (updateFollowupRecordDto.session_id !== undefined) {
      updateData.sessionId = updateFollowupRecordDto.session_id;
    }
    
    // 更新记录
    await this.followupRecordRepository.update(id, updateData);
    
    // 返回更新后的记录
    const updatedRecord = await this.findOne(id);
    console.log('随访记录更新成功:', updatedRecord);
    
    return updatedRecord;
  }

  /**
   * 删除随访记录
   * @param id 记录ID
   * @returns 删除结果
   */
  async remove(id: number): Promise<void> {
    console.log('删除随访记录:', id);
    
    // 先检查记录是否存在
    await this.findOne(id);
    
    // 删除记录
    await this.followupRecordRepository.delete(id);
    
    console.log('随访记录删除成功:', id);
  }

  /**
   * 获取客户的随访统计信息
   * @param customerId 客户ID
   * @returns 统计信息
   */
  async getStatisticsByCustomerId(customerId: number): Promise<{
    totalCallCount: number;
    totalDurationMinutes: number;
    successRate: number;
  }> {
    console.log('获取客户随访统计信息:', customerId);
    
    const records = await this.followupRecordRepository.find({
      where: { customerId },
    });

    // 总通话次数：所有记录数
    const totalCallCount = records.length;

    // 总随访时长：所有记录的通话时长之和，转换为分钟
    const totalDurationSeconds = records
      .filter(record => record.callDuration !== null && record.callDuration !== undefined)
      .reduce((sum, record) => sum + record.callDuration, 0);
    const totalDurationMinutes = Math.round(totalDurationSeconds / 60 * 100) / 100; // 保留两位小数

    // 接通成功率：contact_result = '已接通' 的记录数 / 总记录数
    const successfulCalls = records.filter(record => record.contactResult === '已接通').length;
    const successRate = totalCallCount > 0 ? Math.round((successfulCalls / totalCallCount) * 100) : 0;

    console.log('随访统计结果:', { totalCallCount, totalDurationMinutes, successRate });
    
    return {
      totalCallCount,
      totalDurationMinutes,
      successRate,
    };
  }

  /**
   * 获取客户的联系摘要信息
   * @param customerId 客户ID
   * @returns 包含最新联系时间和平均配合度的信息
   */
  async getContactSummaryByCustomerId(customerId: number): Promise<{
    lastContactTime: Date | null;
    averageCooperation: number;
    totalRecords: number;
  }> {
    console.log('获取客户联系摘要信息:', customerId);
    
    const records = await this.followupRecordRepository.find({
      where: { customerId },
      order: { createTime: 'DESC' },
    });

    let lastContactTime: Date | null = null;
    let averageCooperation = 0;
    const totalRecords = records.length;

    if (records.length > 0) {
      // 获取最新的联系时间
      lastContactTime = records[0].createTime;

      // 计算有配合度评分的记录的平均值
      const recordsWithCooperation = records.filter(
        (record) => record.customerCooperation && record.customerCooperation > 0,
      );
      
      if (recordsWithCooperation.length > 0) {
        const totalCooperation = recordsWithCooperation.reduce(
          (sum, record) => sum + record.customerCooperation,
          0,
        );
        averageCooperation = parseFloat((totalCooperation / recordsWithCooperation.length).toFixed(1));
      }
    }

    console.log('联系摘要结果:', { lastContactTime, averageCooperation, totalRecords });
    
    return {
      lastContactTime,
      averageCooperation,
      totalRecords,
    };
  }

  /**
   * 根据随访记录ID获取录音信息
   * @param recordId 随访记录ID
   * @returns 录音信息
   */
  async getRecordingByFollowupRecordId(recordId: number): Promise<RecordingResponseDto | null> {
    console.log('获取随访记录录音信息:', recordId);

    // 获取随访记录
    const followupRecord = await this.followupRecordRepository.findOne({
      where: { id: recordId },
    });

    if (!followupRecord) {
      throw new NotFoundException('随访记录不存在');
    }

    // 检查是否有session_id
    if (!followupRecord.sessionId) {
      console.log('该随访记录没有session_id，无法查询录音');
      return null;
    }

    // 根据session_id查找通话记录
    const telRecord = await this.telRecordRepository.findOne({
      where: { sessionId: followupRecord.sessionId },
    });

    if (!telRecord) {
      console.log('未找到对应的通话记录，session_id:', followupRecord.sessionId);
      return null;
    }

    // 录音源优先级：
    // 1. 远程录音URL（record_url）
    // 2. 本地录音URL（local_record_url）
    const remoteAudioUrl = telRecord.recordUrl || '';
    const localAudioUrl = telRecord.localRecordUrl || '';
    const audioUrl = remoteAudioUrl || localAudioUrl || '';

    // 如果两个地址都为空，则视为无录音
    if (!audioUrl) {
      console.log('通话记录中没有录音文件URL');
      return null;
    }

    // 获取客户信息
    const customer = await this.customerRepository.findOne({
      where: { ID: followupRecord.customerId },
    });

    const response: RecordingResponseDto = {
      recordingId: telRecord.recordId || followupRecord.sessionId,
      audioUrl: audioUrl,
      duration: telRecord.duration || followupRecord.callDuration || 0,
      customerName: customer?.name || '未知客户',
      callTime: telRecord.time ? new Date(telRecord.time * 1000) : new Date(followupRecord.createTime),
      direction: telRecord.direction || 0,
      caller: telRecord.caller || '',
      callee: telRecord.callee || '',
      transcription: telRecord.transcription || undefined,
      transcriptionDate: telRecord.transcriptionDate || undefined,
      acceptTimestamp: telRecord.acceptTimestamp || undefined,
      remoteAudioUrl: remoteAudioUrl || undefined,
      localAudioUrl: localAudioUrl || undefined,
    };

    console.log('录音信息获取成功:', response);
    return response;
  }

  /**
   * 检查随访记录是否有录音
   * @param recordId 随访记录ID
   * @returns 是否有录音
   */
  async hasRecording(recordId: number): Promise<boolean> {
    const followupRecord = await this.followupRecordRepository.findOne({
      where: { id: recordId },
      select: ['sessionId'],
    });

    if (!followupRecord?.sessionId) {
      return false;
    }

    // 根据session_id查找通话记录
    const telRecord = await this.telRecordRepository.findOne({
      where: { sessionId: followupRecord.sessionId },
      select: ['localRecordUrl', 'recordUrl'],
    });

    // 检查是否有录音文件URL
    return !!(telRecord && (telRecord.localRecordUrl || telRecord.recordUrl));
  }

  /**
   * 上传随访记录文件
   * @param recordId 随访记录ID
   * @param files 文件数组
   * @returns 上传结果
   */
  async uploadFiles(recordId: number, files: Express.Multer.File[]): Promise<FollowupRecordFile[]> {
    // 检查随访记录是否存在
    const record = await this.followupRecordRepository.findOne({
      where: { id: recordId }
    });

    if (!record) {
      throw new NotFoundException(`随访记录 ID ${recordId} 不存在`);
    }

    // 创建上传目录
    const uploadDate = new Date();
    const dateStr = uploadDate.toISOString().slice(0, 10); // YYYY-MM-DD格式
    const uploadDir = path.join('uploads', 'followup_record', dateStr);
    
    // 确保目录存在
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const uploadedFiles: FollowupRecordFile[] = [];

    for (const file of files) {
      try {
        // 生成UUID文件名
        const uuidName = uuidv4();
        const fileExtension = path.extname(file.originalname);
        const newFileName = `${uuidName}${fileExtension}`;
        const filePath = path.join(uploadDir, newFileName);

        // 保存文件
        fs.writeFileSync(filePath, file.buffer);

        // 创建文件记录
        const fileRecord = this.followupRecordFileRepository.create({
          recordId: recordId,
          fileName: file.originalname,
          filePath: filePath,
          fileSize: file.size,
          fileType: file.mimetype,
          uuidName: uuidName,
          uploadTime: uploadDate,
        });

        const savedFile = await this.followupRecordFileRepository.save(fileRecord);
        uploadedFiles.push(savedFile);

        console.log(`文件上传成功: ${file.originalname} -> ${filePath}`);
      } catch (error) {
        console.error(`文件上传失败: ${file.originalname}`, error);
        throw new Error(`文件上传失败: ${file.originalname}`);
      }
    }

    return uploadedFiles;
  }

  /**
   * 获取随访记录的文件列表
   * @param recordId 随访记录ID
   * @returns 文件列表
   */
  async getRecordFiles(recordId: number): Promise<FollowupRecordFile[]> {
    return this.followupRecordFileRepository.find({
      where: { recordId },
      order: { uploadTime: 'DESC' },
    });
  }

  /**
   * 删除随访记录文件
   * @param fileId 文件ID
   * @returns 删除结果
   */
  async deleteFile(fileId: number): Promise<void> {
    const file = await this.followupRecordFileRepository.findOne({
      where: { id: fileId }
    });

    if (!file) {
      throw new NotFoundException(`文件 ID ${fileId} 不存在`);
    }

    try {
      // 删除物理文件
      if (fs.existsSync(file.filePath)) {
        fs.unlinkSync(file.filePath);
      }

      // 删除数据库记录
      await this.followupRecordFileRepository.delete(fileId);

      console.log(`文件删除成功: ${file.fileName}`);
    } catch (error) {
      console.error(`文件删除失败: ${file.fileName}`, error);
      throw new Error(`文件删除失败: ${file.fileName}`);
    }
  }
}
