import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { Logger } from '@nestjs/common';
import { TelRecord } from '../tel-record/entities/tel-record.entity';
import { FollowupRecord } from '../followup-record/entities/followup-record.entity';
import { CustomerPhone } from '../customer/entities/customer.entity';
import * as ExcelJS from 'exceljs';
import * as path from 'path';
import * as fs from 'fs';

/**
 * 随访记录与通话记录关联补充脚本
 * 
 * 功能：补充已有随访记录与通话记录之间的关联关系
 * 
 * 处理逻辑：
 * 1. 逻辑1（优先）：已有 recording_id 但缺 session_id - 直接通过 recording_id 查找
 * 2. 逻辑2（次要）：既没有 recording_id 也没有 session_id - 通过客户和时间匹配
 * 
 * 更新字段：session_id, recording_id, has_recording（仅这3个字段）
 */

/**
 * 处理结果接口
 */
interface ProcessingResult {
  followupRecordId: number;      // 随访记录ID
  customerId: number;             // 客户ID
  processType: string;            // 处理类型（逻辑1/逻辑2）
  status: string;                 // 状态（成功/失败/跳过）
  updatedFields: string[];        // 更新的字段列表
  telRecordId?: number;           // 关联的通话记录ID（如果有）
  sessionId?: string;             // 更新的session_id
  recordingId?: string;           // 更新的recording_id
  timeDiff?: number;              // 时间差（秒）
  reason?: string;                // 跳过或失败原因
  errorType?: string;             // 错误类型（如果失败）
  errorMessage?: string;          // 错误信息（如果失败）
  errorDetails?: string;          // 错误详细堆栈（如果失败）
  processTime: Date;              // 处理时间
}

/**
 * 统计信息接口
 */
interface ProcessingStats {
  totalRecords: number;              // 总记录数
  successCount: number;              // 成功数量
  failedCount: number;               // 失败数量
  skippedCount: number;              // 跳过数量
  logic1Count: number;               // 逻辑1处理数量
  logic2Count: number;               // 逻辑2处理数量
  successRecords: ProcessingResult[];  // 成功记录列表
  failedRecords: ProcessingResult[];   // 失败记录列表
  skippedRecords: ProcessingResult[];  // 跳过记录列表
}

/**
 * 关联补充处理器
 */
class FollowupTelRecordLinker {
  private readonly logger = new Logger(FollowupTelRecordLinker.name);
  private dataSource: DataSource;
  private stats: ProcessingStats = {
    totalRecords: 0,
    successCount: 0,
    failedCount: 0,
    skippedCount: 0,
    logic1Count: 0,
    logic2Count: 0,
    successRecords: [],
    failedRecords: [],
    skippedRecords: [],
  };

  // 时间容差（秒）：30分钟
  private readonly TIME_TOLERANCE = 1800;

  // 测试模式：限制处理条数（null 表示不限制，生产环境请设置为 null）
  private readonly TEST_LIMIT: number | null = null;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
  }

  /**
   * 执行主流程
   */
  async execute(): Promise<void> {
    this.logger.log('🚀 开始执行随访记录与通话记录关联补充脚本');

    try {
      // 1. 查询需要处理的随访记录
      const followupRecords = await this.getFollowupRecords();
      this.stats.totalRecords = followupRecords.length;

      if (followupRecords.length === 0) {
        this.logger.warn('⚠️  没有需要处理的随访记录');
        return;
      }

      // 统计两种逻辑的记录数
      const logic1Records = followupRecords.filter(r => r.recordingId && !r.sessionId);
      const logic2Records = followupRecords.filter(r => !r.recordingId && !r.sessionId);

      this.logger.log(`📊 找到 ${followupRecords.length} 条记录需要处理`);
      this.logger.log(`  ├─ 逻辑1（有recording_id）: ${logic1Records.length} 条`);
      this.logger.log(`  └─ 逻辑2（都没有）: ${logic2Records.length} 条`);

      // 2. 批量处理
      this.logger.log('🔄 开始批量处理...');
      await this.processRecords(followupRecords);

      // 3. 输出统计
      this.printStats();

      // 4. 导出Excel报表
      await this.exportToExcel();

    } catch (error) {
      this.logger.error('❌ 脚本执行失败:', error);
      throw error;
    }
  }

  /**
   * 查询需要处理的随访记录
   */
  private async getFollowupRecords(): Promise<FollowupRecord[]> {
    this.logger.log('🔍 查询需要处理的随访记录...');

    const queryBuilder = this.dataSource
      .getRepository(FollowupRecord)
      .createQueryBuilder('fr')
      .where('fr.sessionId IS NULL')
      .andWhere('fr.contactMethod = :method', { method: 'phone' })
      .orderBy('fr.createTime', 'DESC');

    // 测试模式：限制处理条数
    if (this.TEST_LIMIT !== null) {
      this.logger.warn(`⚠️  测试模式：只处理前 ${this.TEST_LIMIT} 条记录`);
      queryBuilder.limit(this.TEST_LIMIT);
    }

    const records = await queryBuilder.getMany();

    return records;
  }

  /**
   * 批量处理记录
   */
  private async processRecords(records: FollowupRecord[]): Promise<void> {
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const progress = `[${i + 1}/${records.length}]`;

      try {
        this.logger.log(`📞 ${progress} 处理随访记录 ID: ${record.id}`);

        // 判断使用哪个逻辑
        if (record.recordingId && !record.sessionId) {
          // 逻辑1：已有 recording_id，补充 session_id
          await this.processLogic1(record);
        } else if (!record.recordingId && !record.sessionId) {
          // 逻辑2：通过时间和客户匹配
          await this.processLogic2(record);
        }

        // 每处理50条输出一次进度
        if ((i + 1) % 50 === 0) {
          this.logger.log(`📈 进度更新: 已处理 ${i + 1}/${records.length} 条记录`);
        }

      } catch (error) {
        this.logger.error(`❌ ${progress} 处理失败:`, error);
        this.recordFailure(record, error);
      }
    }
  }

  /**
   * 逻辑1：通过 recording_id 补充 session_id
   */
  private async processLogic1(record: FollowupRecord): Promise<void> {
    try {
      // 查找对应的通话记录
      const telRecord = await this.dataSource
        .getRepository(TelRecord)
        .createQueryBuilder('tr')
        .where('tr.record_id = :recordingId', { recordingId: record.recordingId })
        .getOne();

      if (!telRecord) {
        this.recordSkip(record, '逻辑1', '找不到对应的通话记录', 
          `recording_id: ${record.recordingId} 在 Tel_Record 表中不存在`);
        return;
      }

      if (!telRecord.session_id) {
        this.recordSkip(record, '逻辑1', '通话记录缺少session_id', 
          `Tel_Record.id: ${telRecord.id} 的 session_id 为 NULL`);
        return;
      }

      // 更新 session_id
      await this.dataSource
        .getRepository(FollowupRecord)
        .update(record.id, {
          sessionId: telRecord.session_id,
        });

      this.logger.log(`  └─ ✅ 更新成功: session_id`);

      // 记录成功
      this.recordSuccess(record, '逻辑1', ['session_id'], telRecord);
      this.stats.logic1Count++;

    } catch (error) {
      throw error;
    }
  }

  /**
   * 逻辑2：通过时间和客户匹配
   */
  private async processLogic2(record: FollowupRecord): Promise<void> {
    try {
      // 1. 获取客户的电话号码
      const customerPhones = await this.dataSource
        .getRepository(CustomerPhone)
        .createQueryBuilder('cp')
        .where('cp.customerId = :customerId', { customerId: record.customerId })
        .getMany();

      if (customerPhones.length === 0) {
        this.recordSkip(record, '逻辑2', '找不到电话号码', 
          `Customer_Phone 表中无客户 ${record.customerId} 的电话记录`);
        return;
      }

      const phones = customerPhones.map(cp => cp.phone);

      // 2. 查找时间匹配的通话记录
      const createTimeTs = Math.floor(new Date(record.createTime).getTime() / 1000);

      const telRecords = await this.dataSource
        .getRepository(TelRecord)
        .createQueryBuilder('tr')
        .where('REPLACE(tr.callee, :prefix, :empty) IN (:...phones)', { 
          prefix: '0086', 
          empty: '',
          phones 
        })
        .andWhere('tr.ended_timestamp IS NOT NULL')
        .andWhere('ABS(tr.ended_timestamp - :createTime) <= :tolerance', {
          createTime: createTimeTs,
          tolerance: this.TIME_TOLERANCE,
        })
        .andWhere('tr.record_id IS NOT NULL')
        .andWhere('tr.session_id IS NOT NULL')
        .getMany();

      if (telRecords.length === 0) {
        this.recordSkip(record, '逻辑2', '没有匹配的通话记录', 
          `30分钟内没有找到时间接近的通话记录（客户电话: ${phones.join(', ')}）`);
        return;
      }

      // 3. 选择时间最接近的
      let closestRecord = telRecords[0];
      let minTimeDiff = Math.abs(telRecords[0].ended_timestamp - createTimeTs);

      for (const tr of telRecords) {
        const timeDiff = Math.abs(tr.ended_timestamp - createTimeTs);
        if (timeDiff < minTimeDiff) {
          minTimeDiff = timeDiff;
          closestRecord = tr;
        }
      }

      // 4. 更新字段
      await this.dataSource
        .getRepository(FollowupRecord)
        .update(record.id, {
          sessionId: closestRecord.session_id,
          recordingId: closestRecord.record_id,
          hasRecording: 1,
        });

      this.logger.log(`  └─ 逻辑2: 找到匹配的通话记录，时间差: ${minTimeDiff}秒`);
      this.logger.log(`  └─ ✅ 更新成功: session_id, recording_id, has_recording`);

      // 记录成功
      this.recordSuccess(record, '逻辑2', ['session_id', 'recording_id', 'has_recording'], 
        closestRecord, minTimeDiff);
      this.stats.logic2Count++;

    } catch (error) {
      throw error;
    }
  }

  /**
   * 记录成功
   */
  private recordSuccess(
    record: FollowupRecord,
    processType: string,
    updatedFields: string[],
    telRecord: TelRecord,
    timeDiff?: number
  ): void {
    this.stats.successCount++;
    this.stats.successRecords.push({
      followupRecordId: record.id,
      customerId: record.customerId,
      processType,
      status: '成功',
      updatedFields,
      telRecordId: telRecord.id,
      sessionId: telRecord.session_id,
      recordingId: telRecord.record_id,
      timeDiff,
      processTime: new Date(),
    });
  }

  /**
   * 记录跳过
   */
  private recordSkip(
    record: FollowupRecord,
    processType: string,
    reason: string,
    details: string
  ): void {
    this.logger.log(`  └─ ⏭️  跳过: ${reason}`);
    this.stats.skippedCount++;
    this.stats.skippedRecords.push({
      followupRecordId: record.id,
      customerId: record.customerId,
      processType,
      status: '跳过',
      updatedFields: [],
      reason,
      errorDetails: details,
      processTime: new Date(),
    });
  }

  /**
   * 记录失败
   */
  private recordFailure(record: FollowupRecord, error: any): void {
    const errorMessage = error.message || '未知错误';
    let errorType = '未知错误';

    // 判断错误类型
    if (errorMessage.includes('Duplicate') || errorMessage.includes('duplicate')) {
      errorType = '数据库错误';
    } else if (errorMessage.includes('Connection') || errorMessage.includes('timeout')) {
      errorType = '查询错误';
    } else if (errorMessage.includes('transaction') || errorMessage.includes('Transaction')) {
      errorType = '事务错误';
    } else if (errorMessage.includes('type') || errorMessage.includes('format')) {
      errorType = '数据异常';
    }

    this.stats.failedCount++;
    this.stats.failedRecords.push({
      followupRecordId: record.id,
      customerId: record.customerId,
      processType: record.recordingId ? '逻辑1' : '逻辑2',
      status: '失败',
      updatedFields: [],
      errorType,
      errorMessage,
      errorDetails: error.stack || errorMessage,
      processTime: new Date(),
    });
  }

  /**
   * 输出统计信息
   */
  private printStats(): void {
    this.logger.log('\n📊 ==================== 处理结果统计 ====================');
    this.logger.log(`📞 需要处理的记录总数: ${this.stats.totalRecords}`);
    this.logger.log(`✅ 处理成功: ${this.stats.successCount}`);
    this.logger.log(`  ├─ 逻辑1处理: ${this.stats.logic1Count}`);
    this.logger.log(`  └─ 逻辑2处理: ${this.stats.logic2Count}`);
    this.logger.log(`❌ 处理失败: ${this.stats.failedCount}`);
    this.logger.log(`⏭️  跳过记录: ${this.stats.skippedCount}`);

    const successRate = this.stats.totalRecords > 0
      ? ((this.stats.successCount / this.stats.totalRecords) * 100).toFixed(2)
      : '0.00';
    this.logger.log(`📈 成功率: ${successRate}%`);
  }

  /**
   * 导出Excel报表
   */
  private async exportToExcel(): Promise<void> {
    try {
      this.logger.log('\n📊 开始生成 Excel 统计报表...');

      const workbook = new ExcelJS.Workbook();
      workbook.creator = '随访记录关联补充脚本';
      workbook.created = new Date();
      workbook.modified = new Date();

      // 创建4个工作表
      await this.createOverviewSheet(workbook);
      await this.createSuccessSheet(workbook);
      await this.createFailedSheet(workbook);
      await this.createSkippedSheet(workbook);

      // 生成文件名
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      const fileName = `随访记录关联补充统计_${timestamp}.xlsx`;
      const filePath = path.join(process.cwd(), 'reports', fileName);

      // 确保目录存在
      const reportsDir = path.dirname(filePath);
      if (!fs.existsSync(reportsDir)) {
        fs.mkdirSync(reportsDir, { recursive: true });
      }

      // 保存文件
      await workbook.xlsx.writeFile(filePath);

      this.logger.log(`✅ Excel 统计报表已生成: ${filePath}`);
      this.logger.log(`📁 报表包含 ${workbook.worksheets.length} 个工作表`);

    } catch (error) {
      this.logger.error('❌ 生成 Excel 报表失败:', error);
    }
  }

  /**
   * 创建总览统计工作表
   */
  private async createOverviewSheet(workbook: ExcelJS.Workbook): Promise<void> {
    const worksheet = workbook.addWorksheet('📊 总览统计');

    worksheet.columns = [
      { header: '统计项目', key: 'item', width: 25 },
      { header: '数量', key: 'count', width: 15 },
      { header: '占比(%)', key: 'percentage', width: 15 },
      { header: '说明', key: 'description', width: 40 },
    ];

    // 添加标题
    const titleRow = worksheet.addRow(['随访记录与通话记录关联补充统计报告']);
    titleRow.getCell(1).font = { size: 16, bold: true };
    titleRow.getCell(1).alignment = { horizontal: 'center' };
    worksheet.mergeCells('A1:D1');

    // 添加生成时间
    const timeRow = worksheet.addRow([`生成时间: ${new Date().toLocaleString('zh-CN')}`]);
    timeRow.getCell(1).font = { size: 12, color: { argb: '666666' } };
    worksheet.mergeCells('A2:D2');

    worksheet.addRow([]);

    // 表头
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
    const total = this.stats.totalRecords;
    const calcPercentage = (count: number) => 
      total > 0 ? ((count / total) * 100).toFixed(2) : '0.00';

    // 统计数据
    const statsData = [
      ['需要处理的记录总数', this.stats.totalRecords, '100.00', '符合条件的随访记录总数'],
      ['处理成功', this.stats.successCount, calcPercentage(this.stats.successCount), '成功更新关联关系的记录'],
      ['处理失败', this.stats.failedCount, calcPercentage(this.stats.failedCount), '处理过程中发生错误的记录'],
      ['跳过记录', this.stats.skippedCount, calcPercentage(this.stats.skippedCount), '不符合处理条件而跳过的记录'],
      ['逻辑1处理数', this.stats.logic1Count, calcPercentage(this.stats.logic1Count), '通过recording_id补充session_id'],
      ['逻辑2处理数', this.stats.logic2Count, calcPercentage(this.stats.logic2Count), '通过时间匹配补充关联'],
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
        
        if (colNumber === 2) {
          cell.numFmt = '#,##0';
        } else if (colNumber === 3) {
          cell.numFmt = '0.00%';
          cell.value = parseFloat(data[2] as string) / 100;
        }
      });
    });

    // 成功率汇总
    const successRate = total > 0 ? (this.stats.successCount / total) : 0;
    worksheet.addRow([]);
    const summaryRow = worksheet.addRow(['整体成功率', successRate, '', '处理成功数量占总数的比例']);
    summaryRow.getCell(1).font = { bold: true };
    summaryRow.getCell(2).font = { 
      bold: true, 
      color: { argb: successRate > 0.8 ? '00AA00' : successRate > 0.5 ? 'FF8800' : 'FF0000' } 
    };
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

    worksheet.columns = [
      { header: '随访记录ID', key: 'followupRecordId', width: 15 },
      { header: '客户ID', key: 'customerId', width: 12 },
      { header: '处理类型', key: 'processType', width: 12 },
      { header: '更新字段', key: 'updatedFields', width: 35 },
      { header: '通话记录ID', key: 'telRecordId', width: 15 },
      { header: 'session_id', key: 'sessionId', width: 38 },
      { header: 'recording_id', key: 'recordingId', width: 38 },
      { header: '时间差(秒)', key: 'timeDiff', width: 12 },
      { header: '处理时间', key: 'processTime', width: 20 },
    ];

    // 表头样式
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
    this.stats.successRecords.forEach((record) => {
      const row = worksheet.addRow({
        followupRecordId: record.followupRecordId,
        customerId: record.customerId,
        processType: record.processType,
        updatedFields: record.updatedFields.join(', '),
        telRecordId: record.telRecordId || '',
        sessionId: record.sessionId || '',
        recordingId: record.recordingId || '',
        timeDiff: record.timeDiff || '-',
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
    if (worksheet.rowCount > 1) {
      worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: worksheet.rowCount, column: worksheet.columnCount }
      };
    }
  }

  /**
   * 创建失败记录工作表
   */
  private async createFailedSheet(workbook: ExcelJS.Workbook): Promise<void> {
    const worksheet = workbook.addWorksheet('❌ 失败记录');

    worksheet.columns = [
      { header: '随访记录ID', key: 'followupRecordId', width: 15 },
      { header: '客户ID', key: 'customerId', width: 12 },
      { header: '处理类型', key: 'processType', width: 12 },
      { header: '错误类型', key: 'errorType', width: 20 },
      { header: '错误信息', key: 'errorMessage', width: 40 },
      { header: '详细说明', key: 'errorDetails', width: 50 },
      { header: '处理时间', key: 'processTime', width: 20 },
    ];

    // 表头样式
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
    this.stats.failedRecords.forEach((record) => {
      const row = worksheet.addRow({
        followupRecordId: record.followupRecordId,
        customerId: record.customerId,
        processType: record.processType,
        errorType: record.errorType || '未知错误',
        errorMessage: record.errorMessage || '',
        errorDetails: record.errorDetails || '',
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
    if (worksheet.rowCount > 1) {
      worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: worksheet.rowCount, column: worksheet.columnCount }
      };
    }
  }

  /**
   * 创建跳过记录工作表
   */
  private async createSkippedSheet(workbook: ExcelJS.Workbook): Promise<void> {
    const worksheet = workbook.addWorksheet('⏭️ 跳过记录');

    worksheet.columns = [
      { header: '随访记录ID', key: 'followupRecordId', width: 15 },
      { header: '客户ID', key: 'customerId', width: 12 },
      { header: '处理类型', key: 'processType', width: 12 },
      { header: '跳过原因', key: 'reason', width: 25 },
      { header: '详细说明', key: 'errorDetails', width: 50 },
      { header: '处理时间', key: 'processTime', width: 20 },
    ];

    // 表头样式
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
        followupRecordId: record.followupRecordId,
        customerId: record.customerId,
        processType: record.processType,
        reason: record.reason || '',
        errorDetails: record.errorDetails || '',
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
    if (worksheet.rowCount > 1) {
      worksheet.autoFilter = {
        from: { row: 1, column: 1 },
        to: { row: worksheet.rowCount, column: worksheet.columnCount }
      };
    }
  }
}

/**
 * 脚本入口函数
 */
async function bootstrap() {
  const logger = new Logger('FollowupTelRecordLinker');

  try {
    // 创建NestJS应用实例
    const app = await NestFactory.createApplicationContext(AppModule, {
      logger: ['log', 'error', 'warn'],
    });

    // 获取数据源
    const dataSource = app.get(DataSource);

    // 创建处理器实例并执行
    const linker = new FollowupTelRecordLinker(dataSource);
    await linker.execute();

    // 关闭应用
    await app.close();

    logger.log('🎉 ==================== 脚本执行完成 ====================');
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

export { FollowupTelRecordLinker };

