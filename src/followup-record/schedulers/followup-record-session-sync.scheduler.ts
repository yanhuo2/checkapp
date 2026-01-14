import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { FollowupRecord } from '../entities/followup-record.entity';
import { TelRecord } from '../entities/tel-record.entity';
import { CustomerPhone } from '../../customer/entities/customer.entity';
import { FollowupTask } from 'src/followup-task/entities/followup-task.entity';

/**
 * 随访记录SessionId同步定时任务
 * 功能：为缺失sessionId的随访记录补充关联的通话记录sessionId
 * 执行频率：每5分钟执行一次
 */
@Injectable()
export class FollowupRecordSessionSyncScheduler {
  private readonly logger = new Logger(FollowupRecordSessionSyncScheduler.name);
  private readonly MAX_RETRY_COUNT = 5; // 最大重试次数
  private readonly TIME_WINDOW_SECONDS = 600; // 时间窗口：10分钟

  constructor(
    @InjectRepository(FollowupRecord)
    private followupRecordRepository: Repository<FollowupRecord>,
    @InjectRepository(TelRecord)
    private telRecordRepository: Repository<TelRecord>,
    @InjectRepository(CustomerPhone)
    private customerPhoneRepository: Repository<CustomerPhone>,
  ) {}

  /**
   * 每5分钟执行一次，补充缺失的sessionId
   */
  @Cron('*/5 * * * *')
  async syncMissingSessionIds() {
    const startTime = Date.now();
    this.logger.log('开始补充随访记录缺失的sessionId...');

    try {
      // 1. 查询所有没有sessionId且重试次数未超限的随访记录
      // 排序优先级：重试次数最小 -> 更新时间最近
      const recordsWithoutSession = await this.followupRecordRepository
        .createQueryBuilder('record')
        .innerJoin(FollowupTask, 'task', 'record.task_id = task.id')//取有task任务的随访记录数据
        .where('record.session_id IS NULL')
        .andWhere('record.session_sync_retry_count < :maxRetry', { maxRetry: this.MAX_RETRY_COUNT })
        .orderBy('record.session_sync_retry_count', 'ASC') // 重试次数最小的优先
        .addOrderBy('record.update_time', 'DESC') // 更新时间最近的优先
        .limit(1000) // 每次处理最多1000条记录，避免一次性处理过多
        .getMany();

      if (recordsWithoutSession.length === 0) {
        this.logger.debug('没有需要补充sessionId的随访记录（排除已达最大重试次数的记录）');
        return {
          success: true,
          totalRecords: 0,
          matchedRecords: 0,
          updatedRecords: 0,
          skippedRecords: 0,
        };
      }

      this.logger.log(`找到${recordsWithoutSession.length}条缺失sessionId的随访记录`);

      let matchedCount = 0;
      let updatedCount = 0;
      let skippedCount = 0;

      // 2. 遍历每条随访记录，尝试匹配通话记录
      for (const record of recordsWithoutSession) {
        try {
          const result = await this.matchAndUpdateSessionId(record);
          if (result.matched) {
            matchedCount++;
            updatedCount++;
          } else if (result.incrementRetry) {
            // 未匹配但增加了重试计数
            skippedCount++;
          }
        } catch (error) {
          this.logger.error(
            `处理随访记录ID=${record.id}时出错: ${error.message}`,
            error.stack,
          );
          // 即使出错也要增加重试计数
          await this.incrementRetryCount(record.id);
          skippedCount++;
        }
      }

      const executionTime = Date.now() - startTime;
      const result = {
        success: true,
        totalRecords: recordsWithoutSession.length,
        matchedRecords: matchedCount,
        updatedRecords: updatedCount,
        skippedRecords: skippedCount,
        executionTime: `${executionTime}ms`,
      };

      this.logger.log(
        `SessionId补充完成: 总计${result.totalRecords}条，匹配${result.matchedRecords}条，` +
        `更新${result.updatedRecords}条，跳过${result.skippedRecords}条，耗时${result.executionTime}`,
      );

      return result;
    } catch (error) {
      this.logger.error(`补充sessionId定时任务执行失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 为单条随访记录匹配并更新sessionId
   * @param record 随访记录
   * @returns 匹配结果 {matched: 是否匹配成功, incrementRetry: 是否增加重试计数}
   */
  private async matchAndUpdateSessionId(record: FollowupRecord): Promise<{matched: boolean, incrementRetry: boolean}> {
    try {
      // 1. 查询客户的所有电话号码
      const customerPhones = await this.customerPhoneRepository.find({
        where: {
          customerId: record.customerId,
        },
      });

      if (customerPhones.length === 0) {
        this.logger.debug(`随访记录ID=${record.id}的客户ID=${record.customerId}没有关联电话号码`);
        await this.incrementRetryCount(record.id);
        return { matched: false, incrementRetry: true };
      }

      const phoneNumbers = customerPhones.map(cp => cp.phone).filter(p => p);

      if (phoneNumbers.length === 0) {
        this.logger.debug(`随访记录ID=${record.id}的客户ID=${record.customerId}没有有效电话号码`);
        await this.incrementRetryCount(record.id);
        return { matched: false, incrementRetry: true };
      }

      // 生成多种号码格式变体以处理0086、+86、86等前缀
      const phoneVariants = this.generatePhoneVariants(phoneNumbers);

      // 2. 获取随访记录的创建时间和更新时间，转换为时间戳（秒）
      const createTimeStamp = Math.floor(new Date(record.createTime).getTime() / 1000);
      const updateTimeStamp = Math.floor(new Date(record.updateTime).getTime() / 1000);
      
      // 时间误差范围（基于创建时间和更新时间）
      const createMinTimestamp = createTimeStamp - this.TIME_WINDOW_SECONDS;
      const createMaxTimestamp = createTimeStamp + this.TIME_WINDOW_SECONDS;
      const updateMinTimestamp = updateTimeStamp - this.TIME_WINDOW_SECONDS;
      const updateMaxTimestamp = updateTimeStamp + this.TIME_WINDOW_SECONDS;

      // 4. 在通话记录表中查找匹配的记录
      // 条件：号码匹配 + 时间在误差范围内（使用创建时间OR更新时间）+ 未被其他随访记录关联
      const queryBuilder = this.telRecordRepository.createQueryBuilder('tel');

      queryBuilder
        .where('tel.callee IN (:...phones)', { phones: phoneVariants })
        .andWhere(
          // 时间匹配：基于创建时间或更新时间的时间窗口
          '(' +
          // 基于创建时间的时间窗口
          '((tel.accept_timestamp BETWEEN :createMinTime AND :createMaxTime) OR ' +
          '(tel.start_timestamp BETWEEN :createMinTime AND :createMaxTime) OR ' +
          '(tel.ended_timestamp BETWEEN :createMinTime AND :createMaxTime))' +
          ' OR ' +
          // 基于更新时间的时间窗口
          '((tel.accept_timestamp BETWEEN :updateMinTime AND :updateMaxTime) OR ' +
          '(tel.start_timestamp BETWEEN :updateMinTime AND :updateMaxTime) OR ' +
          '(tel.ended_timestamp BETWEEN :updateMinTime AND :updateMaxTime))' +
          ')',
          {
            createMinTime: createMinTimestamp,
            createMaxTime: createMaxTimestamp,
            updateMinTime: updateMinTimestamp,
            updateMaxTime: updateMaxTimestamp,
          },
        );

      // 排除已被其他随访记录关联的通话记录
      queryBuilder.andWhere(qb => {
        const existsQb = qb.subQuery()
          .select('1')
          .from(FollowupRecord, 'fr')
          .where('fr.session_id = tel.session_id')
          .getQuery();
        return `NOT EXISTS ${existsQb}`;
      });

      // 排序：优先已接通的通话记录（duration > 0 或 accept_timestamp 不为空），然后按时间接近度排序
      queryBuilder
        .orderBy('CASE WHEN tel.duration > 0 OR tel.accept_timestamp IS NOT NULL THEN 0 ELSE 1 END', 'ASC')
        .addOrderBy('ABS(COALESCE(tel.accept_timestamp, tel.start_timestamp) - :referenceTime)', 'ASC')
        .setParameter('referenceTime', updateTimeStamp)
        .limit(1);

      const matchedTelRecord = await queryBuilder.getOne();

      if (!matchedTelRecord) {
        this.logger.debug(
          `随访记录ID=${record.id}未找到匹配的通话记录 ` +
          `(客户电话: ${phoneNumbers.join(', ')}, ` +
          `创建时间: ${new Date(createTimeStamp * 1000).toLocaleString()}, ` +
          `更新时间: ${new Date(updateTimeStamp * 1000).toLocaleString()}, ` +
          `重试次数: ${record.sessionSyncRetryCount + 1}/${this.MAX_RETRY_COUNT})`,
        );
        // 增加重试计数
        await this.incrementRetryCount(record.id);
        return { matched: false, incrementRetry: true };
      }

      // 4. 更新随访记录的sessionId和相关字段
      const updateData: Partial<FollowupRecord> = {
        sessionId: matchedTelRecord.sessionId,
      };

      // 如果通话时长为空，也更新通话时长
      if (!record.callDuration && matchedTelRecord.duration) {
        updateData.callDuration = matchedTelRecord.duration;
      }

      // 如果没有录音标记但通话记录有录音，更新录音标记
      if (!record.hasRecording && (matchedTelRecord.recordUrl || matchedTelRecord.localRecordUrl)) {
        updateData.hasRecording = 1;
      }

      // 如果没有recordingId，也补充上
      if (!record.recordingId && matchedTelRecord.recordId) {
        updateData.recordingId = matchedTelRecord.recordId;
      }

      await this.followupRecordRepository.update(record.id, updateData);

      const telTimestamp = matchedTelRecord.acceptTimestamp || matchedTelRecord.startTimestamp;
      const timeDiffCreate = Math.abs(telTimestamp - createTimeStamp);
      const timeDiffUpdate = Math.abs(telTimestamp - updateTimeStamp);
      const timeDiff = Math.min(timeDiffCreate, timeDiffUpdate);
      const isConnected = matchedTelRecord.duration > 0 || matchedTelRecord.acceptTimestamp;
      this.logger.log(
        `✅ 随访记录ID=${record.id}成功关联sessionId=${matchedTelRecord.sessionId} ` +
        `(通话时间差: ${timeDiff}秒, 主叫: ${matchedTelRecord.caller}, 被叫: ${matchedTelRecord.callee}, ` +
        `已接通: ${isConnected ? '是' : '否'})`,
      );

      return { matched: true, incrementRetry: false };
    } catch (error) {
      this.logger.error(
        `匹配随访记录ID=${record.id}的sessionId失败: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * 增加重试计数
   * @param recordId 随访记录ID
   */
  private async incrementRetryCount(recordId: number): Promise<void> {
    try {
      await this.followupRecordRepository.increment(
        { id: recordId },
        'sessionSyncRetryCount',
        1,
      );
    } catch (error) {
      this.logger.error(`增加重试计数失败(记录ID=${recordId}): ${error.message}`);
    }
  }

  /**
   * 生成电话号码的多种格式变体
   * 处理0086、+86、86等前缀
   * @param phoneNumbers 原始电话号码列表
   * @returns 包含所有变体的号码列表
   */
  private generatePhoneVariants(phoneNumbers: string[]): string[] {
    const variants = new Set<string>();

    for (const phone of phoneNumbers) {
      if (!phone) continue;

      // 添加原始号码
      variants.add(phone);

      // 移除所有空格和短横线
      const cleanPhone = phone.replace(/[\s-]/g, '');
      variants.add(cleanPhone);

      // 处理各种国际前缀格式
      // 如果有0086前缀，生成不带前缀的版本
      if (cleanPhone.startsWith('0086')) {
        variants.add(cleanPhone.substring(4));
        variants.add('86' + cleanPhone.substring(4));
        variants.add('+86' + cleanPhone.substring(4));
      }
      // 如果有+86前缀
      else if (cleanPhone.startsWith('+86')) {
        variants.add(cleanPhone.substring(3));
        variants.add('86' + cleanPhone.substring(3));
        variants.add('0086' + cleanPhone.substring(3));
      }
      // 如果有86前缀（但不是+86）
      else if (cleanPhone.startsWith('86') && !cleanPhone.startsWith('860')) {
        variants.add(cleanPhone.substring(2));
        variants.add('+86' + cleanPhone.substring(2));
        variants.add('0086' + cleanPhone.substring(2));
      }
      // 纯手机号，添加各种前缀版本
      else if (cleanPhone.length === 11 && cleanPhone.startsWith('1')) {
        variants.add('86' + cleanPhone);
        variants.add('+86' + cleanPhone);
        variants.add('0086' + cleanPhone);
      }
    }

    return Array.from(variants);
  }

  /**
   * 手动触发一次同步任务（用于测试）
   */
  async triggerManually(): Promise<any> {
    this.logger.log('手动触发sessionId补充任务');
    return await this.syncMissingSessionIds();
  }
}
