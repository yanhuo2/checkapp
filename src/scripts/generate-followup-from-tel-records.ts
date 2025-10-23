import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource, Repository } from 'typeorm';
import { Logger } from '@nestjs/common';
import { TelRecord } from '../tel-record/entities/tel-record.entity';
import { FollowupTask } from '../followup-task/entities/followup-task.entity';
import { FollowupRecord } from '../followup-record/entities/followup-record.entity';
import { CustomerPhone } from '../customer/entities/customer.entity';
import { User } from '../user/entities/user.entity';
import { FollowupTaskDict } from '../followup-task-dict/entities/followup-task-dict.entity';
import * as ExcelJS from 'exceljs';
import * as path from 'path';
import * as fs from 'fs';
import * as moment from 'moment';

/**
 * 通话记录反推随访数据脚本
 * 根据通话记录表(Tel_Record)的数据，反推生成随访实例表(Followup_Task)和随访记录表(Followup_Record)的数据
 */

interface ProcessingStats {
  totalTelRecords: number;
  processedSuccessfully: number;
  failedRecords: number;
  skippedCount: number; // 重命名避免冲突
  createdFollowupTasks: number;
  createdFollowupRecords: number;
  errors: Array<{
    telRecordId: number;
    error: string;
    details?: any;
  }>;
  // 新增详细统计数据
  successfulRecords: Array<{
    telRecordId: number;
    customerId: number;
    staffId: number;
    followupTaskId: number;
    followupRecordId: number;
    phone: string;
    endStatus: number;
    taskStatus: string;
    contactResult: string;
    processTime: Date;
  }>;
  skippedRecords: Array<{
    telRecordId: number;
    phone?: string;
    reason: string;
    details?: string;
    processTime: Date;
  }>;
  errorRecords: Array<{
    telRecordId: number;
    phone?: string;
    customerId?: number;
    staffId?: number;
    errorType: string;
    error: string;
    details?: any;
    processTime: Date;
  }>;
}

interface TelRecordProcessingData {
  telRecord: TelRecord;
  customerId?: number;
  staffId?: number;
  taskStatus: string;
  contactResult: string;
  processedPhone: string;
}

class FollowupDataGenerator {
  private readonly logger = new Logger(FollowupDataGenerator.name);
  private dataSource: DataSource;
  private telRecordRepository: Repository<TelRecord>;
  private customerPhoneRepository: Repository<CustomerPhone>;
  private userRepository: Repository<User>;
  private followupTaskRepository: Repository<FollowupTask>;
  private followupRecordRepository: Repository<FollowupRecord>;
  private followupTaskDictRepository: Repository<FollowupTaskDict>;
  private stats: ProcessingStats = {
    totalTelRecords: 0,
    processedSuccessfully: 0,
    failedRecords: 0,
    skippedCount: 0,
    createdFollowupTasks: 0,
    createdFollowupRecords: 0,
    errors: [],
    successfulRecords: [],
    skippedRecords: [],
    errorRecords: [],
  };
  
  // 缓存权重分数，避免重复查询数据库
  private cachedWeightScore: number | null = null;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
    this.telRecordRepository = dataSource.getRepository(TelRecord);
    this.customerPhoneRepository = dataSource.getRepository(CustomerPhone);
    this.userRepository = dataSource.getRepository(User);
    this.followupTaskRepository = dataSource.getRepository(FollowupTask);
    this.followupRecordRepository = dataSource.getRepository(FollowupRecord);
    this.followupTaskDictRepository = dataSource.getRepository(FollowupTaskDict);
  }

  /**
   * 执行主要的生成流程
   */
  async execute(): Promise<void> {
    this.logger.log('🚀 开始执行通话记录反推随访数据脚本');
    
    try {
      // 1. 获取需要处理的通话记录
      const telRecords = await this.getTelRecords();
      this.stats.totalTelRecords = telRecords.length;
      this.logger.log(`📊 找到 ${telRecords.length} 条通话记录需要处理`);

      if (telRecords.length === 0) {
        this.logger.warn('⚠️  没有找到需要处理的通话记录');
        return;
      }

      // 2. 批量处理通话记录
      await this.processTelRecords(telRecords);

      // 3. 输出处理结果统计
      this.printProcessingStats();
      
      // 4. 导出 Excel 统计报表
      await this.exportToExcel();

    } catch (error) {
      this.logger.error('❌ 脚本执行过程中发生错误:', error);
      throw error;
    }
  }

  /**
   * 获取需要处理的通话记录数量
   */
  private async getTelRecordCount(): Promise<number> {
    const records = await this.telRecordRepository
      .createQueryBuilder('tr')
      .where('tr.callee IS NOT NULL')
      .andWhere('tr.seat_user IS NOT NULL')
      .andWhere('tr.end_status IS NOT NULL')
      .andWhere('tr.direction = 1') // 只处理呼出电话记录
      .andWhere('tr.record_url IS NOT NULL')
      .andWhere('tr.record_url != ""')
      .andWhere('tr.record_id IS NOT NULL') // 必须有录音ID
      .andWhere('NOT EXISTS (SELECT 1 FROM Followup_Record fr WHERE fr.recording_id = tr.record_id)')
      .getMany();
    
    return records.length;
  }

  /**
   * 获取需要处理的通话记录
   */
  private async getTelRecords(): Promise<TelRecord[]> {
    // 先统计总数
    const totalCount = await this.getTelRecordCount();
    this.logger.log(`🔍 查询需要处理的通话记录... 预计处理 ${totalCount} 条记录`);
    
    if (totalCount === 0) {
      this.logger.log('✅ 没有需要处理的通话记录');
      return [];
    }

    if (totalCount > 10000) {
      this.logger.warn(`⚠️  需要处理的记录数量较大 (${totalCount} 条)，建议分批处理或在低峰期执行`);
    }
    
    // 使用QueryBuilder查询有效的通话记录，排除已经关联了随访记录的
    const telRecords = await this.telRecordRepository
      .createQueryBuilder('tr')
      .where('tr.callee IS NOT NULL')
      .andWhere('tr.seat_user IS NOT NULL')
      .andWhere('tr.end_status IS NOT NULL')
      .andWhere('tr.direction = 1') // 只处理呼出电话记录
      .andWhere('tr.record_url IS NOT NULL')
      .andWhere('tr.record_url != ""')
      .andWhere('tr.record_id IS NOT NULL') // 必须有录音ID
      .andWhere('NOT EXISTS (SELECT 1 FROM Followup_Record fr WHERE fr.recording_id = tr.record_id)')
      .orderBy('tr.time', 'DESC')
      .getMany();

    return telRecords;
  }

  /**
   * 批量处理通话记录
   */
  private async processTelRecords(telRecords: TelRecord[]): Promise<void> {
    this.logger.log('🔄 开始批量处理通话记录...');
    
    for (let i = 0; i < telRecords.length; i++) {
      const telRecord = telRecords[i];
      const progress = `${i + 1}/${telRecords.length}`;
      
      try {
        this.logger.log(`📞 [${progress}] 处理通话记录 ID: ${telRecord.id}`);
        
        // 预处理通话记录数据
        const processingData = await this.preprocessTelRecord(telRecord);
        
        if (!processingData) {
          this.stats.skippedCount++;
          continue;
        }

        // 在事务中创建随访实例和记录
        let followupTaskId: number;
        let followupRecordId: number;
        
        await this.dataSource.transaction(async (manager) => {
          // 创建随访实例
          const followupTask = await this.createFollowupTask(processingData, manager);
          followupTaskId = followupTask.id;
          
          // 创建随访记录
          const followupRecord = await this.createFollowupRecord(processingData, followupTask.id, manager);
          followupRecordId = followupRecord.id;
        });

        // 记录成功处理的详细信息
        this.stats.successfulRecords.push({
          telRecordId: telRecord.id,
          customerId: processingData.customerId!,
          staffId: processingData.staffId!,
          followupTaskId: followupTaskId!,
          followupRecordId: followupRecordId!,
          phone: processingData.processedPhone,
          endStatus: telRecord.end_status,
          taskStatus: processingData.taskStatus,
          contactResult: processingData.contactResult,
          processTime: new Date(),
        });

        this.stats.processedSuccessfully++;
        this.stats.createdFollowupTasks++;
        this.stats.createdFollowupRecords++;

        // 每处理100条记录输出一次进度
        if ((i + 1) % 100 === 0) {
          this.logger.log(`📈 进度更新: 已处理 ${i + 1}/${telRecords.length} 条记录`);
        }

      } catch (error) {
        this.logger.error(`❌ [${progress}] 处理通话记录 ID: ${telRecord.id} 失败:`, error);
        
        // 尝试获取处理数据中的信息
        let processedPhone: string | undefined;
        let customerId: number | undefined;
        let staffId: number | undefined;
        let errorType = '未知错误';
        
        try {
          const processingData = await this.preprocessTelRecord(telRecord);
          if (processingData) {
            processedPhone = processingData.processedPhone;
            customerId = processingData.customerId;
            staffId = processingData.staffId;
          }
        } catch (preprocessError) {
          // 预处理失败，使用原始数据
          processedPhone = this.processPhoneNumber(telRecord.callee);
          errorType = '预处理失败';
        }
        
        // 判断错误类型
        if (error.message.includes('customer') || error.message.includes('客户')) {
          errorType = '客户信息错误';
        } else if (error.message.includes('staff') || error.message.includes('客服')) {
          errorType = '客服信息错误';
        } else if (error.message.includes('database') || error.message.includes('数据库')) {
          errorType = '数据库操作错误';
        } else if (error.message.includes('transaction') || error.message.includes('事务')) {
          errorType = '事务处理错误';
        }
        
        this.stats.failedRecords++;
        this.stats.errors.push({
          telRecordId: telRecord.id,
          error: error.message,
          details: error.stack,
        });
        
        // 记录详细的错误信息
        this.stats.errorRecords.push({
          telRecordId: telRecord.id,
          phone: processedPhone,
          customerId: customerId,
          staffId: staffId,
          errorType: errorType,
          error: error.message,
          details: error.stack,
          processTime: new Date(),
        });
      }
    }
  }

  /**
   * 预处理通话记录数据
   */
  private async preprocessTelRecord(telRecord: TelRecord): Promise<TelRecordProcessingData | null> {
    try {
      // 1. 处理被叫号码，去掉0086前缀
      const processedPhone = this.processPhoneNumber(telRecord.callee);
      
      // 2. 查找客户ID
      const customerId = await this.findCustomerId(processedPhone);
      if (!customerId) {
        this.logger.warn(`⚠️  通话记录 ID: ${telRecord.id} - 未找到对应客户，号码: ${processedPhone}`);
        
        // 记录跳过的详细信息
        this.stats.skippedRecords.push({
          telRecordId: telRecord.id,
          phone: processedPhone,
          reason: '未找到对应客户',
          details: `查找客户失败，号码: ${processedPhone}`,
          processTime: new Date(),
        });
        
        return null;
      }

      // 3. 查找客服ID
      const staffId = await this.findStaffId(telRecord.seat_user);
      if (!staffId) {
        this.logger.warn(`⚠️  通话记录 ID: ${telRecord.id} - 未找到对应客服，seat_user: ${JSON.stringify(telRecord.seat_user)}`);
        
        // 记录跳过的详细信息
        this.stats.skippedRecords.push({
          telRecordId: telRecord.id,
          phone: processedPhone,
          reason: '未找到对应客服',
          details: `查找客服失败，seat_user: ${JSON.stringify(telRecord.seat_user)}`,
          processTime: new Date(),
        });
        
        return null;
      }

      // 4. 映射任务状态和联系结果
      const taskStatus = this.mapTaskStatus(telRecord.end_status);
      const contactResult = await this.mapContactResult(telRecord.end_status);

      return {
        telRecord,
        customerId,
        staffId,
        taskStatus,
        contactResult,
        processedPhone,
      };

    } catch (error) {
      this.logger.error(`❌ 预处理通话记录 ID: ${telRecord.id} 失败:`, error);
      
      // 记录跳过的详细信息
      this.stats.skippedRecords.push({
        telRecordId: telRecord.id,
        phone: telRecord.callee,
        reason: '预处理异常',
        details: `预处理失败: ${error.message}`,
        processTime: new Date(),
      });
      
      return null;
    }
  }

  /**
   * 处理电话号码，去掉0086前缀
   */
  private processPhoneNumber(callee: string): string {
    if (!callee) return '';
    
    if (callee.startsWith('0086')) {
      return callee.substring(4); // 去掉前4位0086
    }
    return callee;
  }

  /**
   * 通过电话号码查找客户ID
   */
  private async findCustomerId(phone: string): Promise<number | null> {
    if (!phone) return null;

    const customerPhone = await this.customerPhoneRepository.findOne({
      where: { phone: phone },
      select: ['customerId'],
    });

    return customerPhone ? customerPhone.customerId : null;
  }

  /**
   * 通过座席信息查找客服ID
   */
  private async findStaffId(seatUser: any): Promise<number | null> {
    if (!seatUser || typeof seatUser !== 'object') return null;

    const userid = seatUser.UserId;
    if (!userid) return null;

    const user = await this.userRepository.findOne({
      where: { tcccUserId: userid },
      select: ['ID'],
    });

    return user ? user.ID : null;
  }

  /**
   * 根据end_status映射任务状态
   */
  private mapTaskStatus(endStatus: number): string {
    const statusMap: Record<number, string> = {
      0: 'pending',    // 异常结束 - 异常需要重新处理
      1: 'completed',  // 正常通话 - 通话成功完成任务
      2: 'pending',    // 未接通 - 未接通需要重新尝试
      100: 'cancelled', // 黑名单 - 黑名单取消任务
      102: 'pending',  // IVR期间用户放弃 - 用户放弃需要重新联系
      103: 'pending',  // 排队时用户放弃 - 用户放弃需要重新联系
      104: 'pending',  // 振铃时用户放弃 - 用户放弃需要重新联系
      105: 'pending',  // 无座席在线 - 系统问题需要重新处理
      106: 'pending',  // 非工作时间 - 时间问题需要重新安排
      107: 'pending',  // IVR后直接结束 - IVR结束需要人工跟进
    };

    return statusMap[endStatus] || 'pending';
  }

  /**
   * 根据end_status映射联系结果
   */
  private async mapContactResult(endStatus: number): Promise<string> {
    const resultMap: Record<number, string> = {
      0: '通话异常',      // 异常结束 - 系统或网络异常
      1: '已接通',        // 正常通话 - 成功接通并通话
      2: '未接通',        // 未接通 - 电话未能接通
      100: '拒接',        // 黑名单 - 号码在黑名单中
      102: '用户挂断',    // IVR期间用户放弃 - IVR阶段用户主动挂断
      103: '用户挂断',    // 排队时用户放弃 - 等待阶段用户主动挂断
      104: '用户挂断',    // 振铃时用户放弃 - 振铃阶段用户主动挂断
      105: '系统繁忙',    // 无座席在线 - 当时无可用座席
      106: '非工作时间',  // 非工作时间 - 在非工作时间呼叫
      107: 'IVR结束',     // IVR后直接结束 - IVR流程后直接结束
    };

    return resultMap[endStatus] || '未知状态';
  }

  /**
   * 创建随访实例
   */
  private async createFollowupTask(
    data: TelRecordProcessingData,
    manager: any
  ): Promise<FollowupTask> {
    // 获取字典权重分数
    const weightScore = await this.getFollowupTaskDictWeight();

    const followupTask = new FollowupTask();
    followupTask.dict_id = 13; // 固定使用ID=13的字典（普通检后随访任务历史）
    followupTask.customer_id = data.customerId!;
    followupTask.staff_id = data.staffId!;
    followupTask.status = data.taskStatus;
    followupTask.priority = null; // 暂不设置
    followupTask.contact_method = 'phone';
    followupTask.notes = null; // 暂不填写
    followupTask.weight_score = weightScore;
    followupTask.order_id = null; // 暂不设置
    followupTask.create_time = new Date();
    followupTask.update_time = new Date();
    // 使用通话记录的呼叫发起时间作为开始时间
    followupTask.startDateTime = data.telRecord.time ? moment.unix(data.telRecord.time).toDate() : null;
    // 使用通话记录的结束时间作为结束时间
    followupTask.endDateTime = data.telRecord.ended_timestamp ? moment.unix(data.telRecord.ended_timestamp).toDate() : null;
    followupTask.group_id = null; // 暂不设置

    return await manager.getRepository(FollowupTask).save(followupTask);
  }

  /**
   * 创建随访记录
   */
  private async createFollowupRecord(
    data: TelRecordProcessingData,
    taskId: number,
    manager: any
  ): Promise<FollowupRecord> {
    const followupRecord = new FollowupRecord();
    followupRecord.taskId = taskId;
    followupRecord.customerId = data.customerId!;
    followupRecord.staffId = data.staffId!;
    followupRecord.content = ''; // 暂不填写
    followupRecord.contactMethod = 'phone';
    followupRecord.contactResult = data.contactResult;
    followupRecord.callDuration = data.telRecord.duration || 0;
    followupRecord.customerCooperation = 5; // 固定5星
    followupRecord.hasRecording = data.telRecord.record_url ? 1 : 0;
    // 修复：使用record_id而不是id，record_id是录音ID（UUID格式）
    followupRecord.recordingId = data.telRecord.record_url ? data.telRecord.record_id : null;
    followupRecord.createTime = new Date();
    followupRecord.updateTime = new Date();

    return await manager.getRepository(FollowupRecord).save(followupRecord);
  }

  /**
   * 获取随访任务字典权重分数（支持缓存，避免重复查询）
   */
  private async getFollowupTaskDictWeight(): Promise<number> {
    // 如果已缓存，直接返回
    if (this.cachedWeightScore !== null) {
      return this.cachedWeightScore;
    }

    // 首次查询并缓存结果
    const followupTaskDict = await this.followupTaskDictRepository.findOne({
      where: { id: 13 },
      select: ['weight_score'],
    });

    this.cachedWeightScore = followupTaskDict ? (followupTaskDict.weight_score || 10.00) : 10.00;
    this.logger.debug(`📋 缓存权重分数: ${this.cachedWeightScore}`);
    
    return this.cachedWeightScore;
  }

  /**
   * 输出处理结果统计
   */
  private printProcessingStats(): void {
    this.logger.log('\n📊 ==================== 处理结果统计 ====================');
    this.logger.log(`📞 总通话记录数: ${this.stats.totalTelRecords}`);
    this.logger.log(`✅ 处理成功: ${this.stats.processedSuccessfully}`);
    this.logger.log(`❌ 处理失败: ${this.stats.failedRecords}`);
    this.logger.log(`⏭️  跳过记录: ${this.stats.skippedCount}`);
    this.logger.log(`🎯 创建随访实例: ${this.stats.createdFollowupTasks}`);
    this.logger.log(`📝 创建随访记录: ${this.stats.createdFollowupRecords}`);
    
    const successRate = this.stats.totalTelRecords > 0 
      ? ((this.stats.processedSuccessfully / this.stats.totalTelRecords) * 100).toFixed(2)
      : '0.00';
    this.logger.log(`📈 成功率: ${successRate}%`);

    if (this.stats.errors.length > 0) {
      this.logger.log('\n❌ ==================== 错误详情 ====================');
      this.stats.errors.forEach((error, index) => {
        this.logger.error(`${index + 1}. 通话记录 ID: ${error.telRecordId}`);
        this.logger.error(`   错误信息: ${error.error}`);
      });
    }

    this.logger.log('\n🎉 ==================== 脚本执行完成 ====================');
  }

  /**
   * 导出统计数据到 Excel 文件
   */
  private async exportToExcel(): Promise<void> {
    try {
      this.logger.log('📊 开始生成 Excel 统计报表...');
      
      // 创建工作簿
      const workbook = new ExcelJS.Workbook();
      workbook.creator = '通话记录反推随访数据脚本';
      workbook.created = new Date();
      workbook.modified = new Date();

      // 创建多个工作表
      await this.createOverviewSheet(workbook);
      await this.createSuccessSheet(workbook);
      await this.createErrorSheet(workbook);
      await this.createSkippedSheet(workbook);

      // 生成文件名（包含时间戳）
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const fileName = `通话记录反推随访数据统计_${timestamp}.xlsx`;
      const filePath = path.join(process.cwd(), 'reports', fileName);
      
      // 确保报告目录存在
      const reportsDir = path.dirname(filePath);
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
      }

      // 保存文件
      await workbook.xlsx.writeFile(filePath);
      
      this.logger.log(`✅ Excel 统计报表已生成: ${filePath}`);
      this.logger.log(`📁 报表包含 ${workbook.worksheets.length} 个工作表`);
      
    } catch (error) {
      this.logger.error('❌ 生成 Excel 统计报表失败:', error);
    }
  }

  /**
   * 创建总览工作表
   */
  private async createOverviewSheet(workbook: ExcelJS.Workbook): Promise<void> {
    const worksheet = workbook.addWorksheet('📊 总览统计');
    
    // 设置列宽
    worksheet.columns = [
      { header: '统计项目', key: 'item', width: 20 },
      { header: '数量', key: 'count', width: 15 },
      { header: '占比(%)', key: 'percentage', width: 15 },
      { header: '说明', key: 'description', width: 40 },
    ];

    // 添加标题
    const titleRow = worksheet.addRow(['通话记录反推随访数据处理统计报告']);
    titleRow.getCell(1).font = { size: 16, bold: true };
    titleRow.getCell(1).alignment = { horizontal: 'center' };
    worksheet.mergeCells('A1:D1');

    // 添加生成时间
    const timeRow = worksheet.addRow([`生成时间: ${new Date().toLocaleString('zh-CN')}`]);
    timeRow.getCell(1).font = { size: 12, color: { argb: '666666' } };
    worksheet.mergeCells('A2:D2');

    // 空行
    worksheet.addRow([]);

    // 添加表头
    const headerRow = worksheet.addRow(['统计项目', '数量', '占比(%)', '说明']);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'E1F5FE' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // 计算百分比
    const total = this.stats.totalTelRecords;
    const calculatePercentage = (count: number) => total > 0 ? ((count / total) * 100).toFixed(2) : '0.00';

    // 添加统计数据
    const statsData = [
      ['总通话记录数', this.stats.totalTelRecords, '100.00', '需要处理的通话记录总数'],
      ['处理成功', this.stats.processedSuccessfully, calculatePercentage(this.stats.processedSuccessfully), '成功创建随访实例和记录'],
      ['处理失败', this.stats.failedRecords, calculatePercentage(this.stats.failedRecords), '处理过程中发生错误'],
      ['跳过记录', this.stats.skippedCount, calculatePercentage(this.stats.skippedCount), '不符合处理条件而跳过'],
      ['创建随访实例', this.stats.createdFollowupTasks, calculatePercentage(this.stats.createdFollowupTasks), '成功创建的随访实例数量'],
      ['创建随访记录', this.stats.createdFollowupRecords, calculatePercentage(this.stats.createdFollowupRecords), '成功创建的随访记录数量'],
    ];

    statsData.forEach((data) => {
      const row = worksheet.addRow(data);
      row.eachCell((cell, colNumber) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
        
        if (colNumber === 2) { // 数量列
          cell.numFmt = '#,##0';
        } else if (colNumber === 3) { // 百分比列
          cell.numFmt = '0.00%';
          cell.value = parseFloat(data[2] as string) / 100;
        }
      });
    });

    // 添加成功率汇总
    const successRate = total > 0 ? (this.stats.processedSuccessfully / total) : 0;
    worksheet.addRow([]);
    const summaryRow = worksheet.addRow(['整体成功率', successRate, '', '处理成功数量占总数的比例']);
    summaryRow.getCell(1).font = { bold: true };
    summaryRow.getCell(2).font = { bold: true, color: { argb: successRate > 0.8 ? '00AA00' : successRate > 0.5 ? 'FF8800' : 'FF0000' } };
    summaryRow.getCell(2).numFmt = '0.00%';
    summaryRow.eachCell((cell) => {
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });
  }

  /**
   * 创建成功记录工作表
   */
  private async createSuccessSheet(workbook: ExcelJS.Workbook): Promise<void> {
    const worksheet = workbook.addWorksheet('✅ 成功记录');
    
    // 设置列
    worksheet.columns = [
      { header: '通话记录ID', key: 'telRecordId', width: 15 },
      { header: '客户ID', key: 'customerId', width: 12 },
      { header: '客服ID', key: 'staffId', width: 12 },
      { header: '随访实例ID', key: 'followupTaskId', width: 15 },
      { header: '随访记录ID', key: 'followupRecordId', width: 15 },
      { header: '电话号码', key: 'phone', width: 15 },
      { header: '结束状态', key: 'endStatus', width: 12 },
      { header: '任务状态', key: 'taskStatus', width: 15 },
      { header: '联系结果', key: 'contactResult', width: 15 },
      { header: '处理时间', key: 'processTime', width: 20 },
    ];

    // 添加表头样式
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'C8E6C9' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // 添加数据
    this.stats.successfulRecords.forEach((record) => {
      const row = worksheet.addRow({
        telRecordId: record.telRecordId,
        customerId: record.customerId,
        staffId: record.staffId,
        followupTaskId: record.followupTaskId,
        followupRecordId: record.followupRecordId,
        phone: record.phone,
        endStatus: record.endStatus,
        taskStatus: record.taskStatus,
        contactResult: record.contactResult,
        processTime: record.processTime.toLocaleString('zh-CN'),
      });
      
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
    });

    // 启用筛选
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: worksheet.rowCount, column: worksheet.columnCount }
    };
  }

  /**
   * 创建错误记录工作表
   */
  private async createErrorSheet(workbook: ExcelJS.Workbook): Promise<void> {
    const worksheet = workbook.addWorksheet('❌ 错误记录');
    
    // 设置列
    worksheet.columns = [
      { header: '通话记录ID', key: 'telRecordId', width: 15 },
      { header: '电话号码', key: 'phone', width: 15 },
      { header: '客户ID', key: 'customerId', width: 12 },
      { header: '客服ID', key: 'staffId', width: 12 },
      { header: '错误类型', key: 'errorType', width: 20 },
      { header: '错误信息', key: 'error', width: 40 },
      { header: '处理时间', key: 'processTime', width: 20 },
    ];

    // 添加表头样式
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFCDD2' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // 添加数据
    this.stats.errorRecords.forEach((record) => {
      const row = worksheet.addRow({
        telRecordId: record.telRecordId,
        phone: record.phone || 'N/A',
        customerId: record.customerId || 'N/A',
        staffId: record.staffId || 'N/A',
        errorType: record.errorType,
        error: record.error,
        processTime: record.processTime.toLocaleString('zh-CN'),
      });
      
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
    });

    // 启用筛选
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: worksheet.rowCount, column: worksheet.columnCount }
    };
  }

  /**
   * 创建跳过记录工作表
   */
  private async createSkippedSheet(workbook: ExcelJS.Workbook): Promise<void> {
    const worksheet = workbook.addWorksheet('⏭️ 跳过记录');
    
    // 设置列
    worksheet.columns = [
      { header: '通话记录ID', key: 'telRecordId', width: 15 },
      { header: '电话号码', key: 'phone', width: 15 },
      { header: '跳过原因', key: 'reason', width: 20 },
      { header: '详细说明', key: 'details', width: 50 },
      { header: '处理时间', key: 'processTime', width: 20 },
    ];

    // 添加表头样式
    const headerRow = worksheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF3E0' }
      };
      cell.border = {
        top: { style: 'thin' },
        left: { style: 'thin' },
        bottom: { style: 'thin' },
        right: { style: 'thin' }
      };
    });

    // 添加数据
    this.stats.skippedRecords.forEach((record) => {
      const row = worksheet.addRow({
        telRecordId: record.telRecordId,
        phone: record.phone || 'N/A',
        reason: record.reason,
        details: record.details || '',
        processTime: record.processTime.toLocaleString('zh-CN'),
      });
      
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' }
        };
      });
    });

    // 启用筛选
    worksheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: worksheet.rowCount, column: worksheet.columnCount }
    };
  }
}

/**
 * 脚本入口函数
 */
async function bootstrap() {
  const logger = new Logger('FollowupGeneratorScript');
  
  try {
    // 创建NestJS应用实例
    const app = await NestFactory.createApplicationContext(AppModule, {
      logger: ['log', 'error', 'warn'],
    });

    // 获取数据源
    const dataSource = app.get(DataSource);

    // 创建生成器实例并执行
    const generator = new FollowupDataGenerator(dataSource);
    await generator.execute();

    // 关闭应用
    await app.close();
    
    logger.log('✅ 脚本执行成功完成');
    process.exit(0);

  } catch (error) {
    logger.error('❌ 脚本执行失败:', error);
    process.exit(1);
  }
}

// 执行脚本
if (require.main === module) {
  bootstrap();
}

export { FollowupDataGenerator };
