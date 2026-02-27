import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan, Like, Between } from "typeorm";
import {
  PendingPdfUpload,
  PendingPdfStatus,
} from "../entities/pending-pdf-upload.entity";
import * as fs from "fs/promises";
import * as path from "path";
import {
  PendingPdfQueryDto,
  PendingPdfQueryResponseDto,
} from "../dto/pending-pdf-query.dto";

/**
 * 待处理PDF服务
 */
@Injectable()
export class PendingPdfService {
  private readonly logger = new Logger(PendingPdfService.name);

  constructor(
    @InjectRepository(PendingPdfUpload)
    private pendingPdfRepository: Repository<PendingPdfUpload>
  ) {}

  /**
   * 检查文件hash是否已存在于待处理列表中
   */
  async findByFileHash(fileHash: string): Promise<PendingPdfUpload | null> {
    return await this.pendingPdfRepository.findOne({
      where: { fileHash },
    });
  }

  /**
   * 检查订单号和客户姓名是否已存在于待处理列表中
   */
  async findByOrderAndCustomer(
    orderCode: string,
    customerName: string
  ): Promise<PendingPdfUpload | null> {
    return await this.pendingPdfRepository.findOne({
      where: {
        orderCode,
        customerName,
        status: PendingPdfStatus.PENDING,
      },
    });
  }

  /**
   * 创建待处理PDF记录
   */
  async create(data: {
    filename: string;
    filePath: string;
    fileHash: string;
    customerName: string;
    orderCode: string;
  }): Promise<PendingPdfUpload> {
    const record = this.pendingPdfRepository.create({
      ...data,
      uploadTime: new Date(),
      status: PendingPdfStatus.PENDING,
      retryCount: 0,
    });

    return await this.pendingPdfRepository.save(record);
  }

  /**
   * 创建上传成功状态的记录
   */
  async createSuccessRecord(data: {
    filename: string;
    filePath: string;
    fileHash: string;
    customerName: string;
    orderCode: string;
  }): Promise<PendingPdfUpload> {
    const record = this.pendingPdfRepository.create({
      ...data,
      uploadTime: new Date(),
      status: PendingPdfStatus.SUCCESS,
      processedTime: new Date(),
      retryCount: 0,
    });

    return await this.pendingPdfRepository.save(record);
  }

  /**
   * 更新待处理PDF记录的上传时间（重新上传的情况）
   */
  async updateUploadTime(id: number): Promise<void> {
    await this.pendingPdfRepository.update(id, {
      uploadTime: new Date(),
      status: PendingPdfStatus.PENDING,
      errorMessage: null,
    });
  }

  /**
   * 标记记录为成功
   */
  async markAsSuccess(id: number): Promise<void> {
    await this.pendingPdfRepository.update(id, {
      status: PendingPdfStatus.SUCCESS,
      processedTime: new Date(),
    });
  }

  /**
   * 标记记录为失败
   */
  async markAsFailed(
    id: number,
    errorMessage: string,
    retryCount: number
  ): Promise<void> {
    await this.pendingPdfRepository.update(id, {
      status: PendingPdfStatus.FAILED,
      errorMessage,
      retryCount,
      processedTime: new Date(),
    });
  }

  /**
   * 标记记录为过期
   */
  async markAsExpired(id: number): Promise<void> {
    await this.pendingPdfRepository.update(id, {
      status: PendingPdfStatus.EXPIRED,
      processedTime: new Date(),
    });
  }

  /**
   * 获取所有待处理的记录（24小时内的）
   * 包括：状态为PENDING的记录 + 状态为FAILED但重试次数未超过最大值的记录
   */
  async getPendingRecords(): Promise<PendingPdfUpload[]> {
    const maxRetryCount = 10; // 最多重试10次
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    return await this.pendingPdfRepository.find({
      where: [
        {
          status: PendingPdfStatus.PENDING,
        },
        {
          status: PendingPdfStatus.FAILED,
          retryCount: LessThan(maxRetryCount),
        },
      ],
      order: {
        uploadTime: "ASC",
      },
    });
  }

  /**
   * 获取需要标记为过期的记录（上传时间超过24小时且状态为pending）
   */
  async getExpiredRecords(): Promise<PendingPdfUpload[]> {
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    return await this.pendingPdfRepository.find({
      where: {
        status: PendingPdfStatus.PENDING,
        uploadTime: LessThan(oneDayAgo),
      },
    });
  }

  /**
   * 删除过期的PDF文件
   */
  async deleteExpiredPdfFiles(records: PendingPdfUpload[]): Promise<void> {
    for (const record of records) {
      try {
        // 检查文件是否存在
        const exists = await fs
          .access(record.filePath)
          .then(() => true)
          .catch(() => false);

        if (exists) {
          await fs.unlink(record.filePath);
          this.logger.log(`✅ 删除过期PDF文件: ${record.filePath}`);
        }
      } catch (error) {
        this.logger.error(
          `❌ 删除PDF文件失败: ${record.filePath}`,
          error.stack
        );
      }
    }
  }

  /**
   * 清理超过30天的过期记录（仅删除文件，保留记录）
   */
  async cleanupOldExpiredFiles(): Promise<void> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const oldRecords = await this.pendingPdfRepository.find({
      where: {
        status: PendingPdfStatus.EXPIRED,
        createdAt: LessThan(thirtyDaysAgo),
      },
    });

    for (const record of oldRecords) {
      try {
        const exists = await fs
          .access(record.filePath)
          .then(() => true)
          .catch(() => false);

        if (exists) {
          await fs.unlink(record.filePath);
          this.logger.log(`✅ 清理30天前的过期文件: ${record.filePath}`);
        }
      } catch (error) {
        this.logger.error(`❌ 清理文件失败: ${record.filePath}`, error.stack);
      }
    }
  }

  /**
   * 将相对时间转换为日期范围
   */
  private convertRelativeTimeToDateRange(relativeTime: string): {
    startDate: Date;
    endDate: Date;
  } | null {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    switch (relativeTime) {
      case "today": {
        // 今天：从今天00:00:00到明天00:00:00
        return {
          startDate: today,
          endDate: tomorrow,
        };
      }
      case "yesterday": {
        // 昨天：从昨天00:00:00到今天00:00:00
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return {
          startDate: yesterday,
          endDate: today,
        };
      }
      case "dayBeforeYesterday": {
        // 前天：从前天00:00:00到昨天00:00:00
        const dayBeforeYesterday = new Date(today);
        dayBeforeYesterday.setDate(dayBeforeYesterday.getDate() - 2);
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return {
          startDate: dayBeforeYesterday,
          endDate: yesterday,
        };
      }
      case "lastWeek": {
        // 近一周：从7天前00:00:00到明天00:00:00
        const lastWeek = new Date(today);
        lastWeek.setDate(lastWeek.getDate() - 7);
        return {
          startDate: lastWeek,
          endDate: tomorrow,
        };
      }
      default:
        return null;
    }
  }

  /**
   * 查询待处理PDF记录（支持分页和多条件筛选）
   */
  async queryRecords(
    queryDto: PendingPdfQueryDto
  ): Promise<PendingPdfQueryResponseDto> {
    const {
      orderCode,
      customerName,
      status,
      startDate,
      page = 1,
      pageSize = 20,
    } = queryDto;

    const where: any = {};

    // 添加查询条件
    if (orderCode) {
      where.orderCode = Like(`%${orderCode}%`);
    }

    if (customerName) {
      where.customerName = Like(`%${customerName}%`);
    }

    if (status) {
      where.status = status;
    }

    // 处理时间范围
    if (startDate) {
      // 尝试转换相对时间
      const dateRange = this.convertRelativeTimeToDateRange(startDate);
      if (dateRange) {
        // 相对时间
        where.uploadTime = Between(dateRange.startDate, dateRange.endDate);
        this.logger.debug(
          `使用相对时间查询: ${startDate}, 范围: ${dateRange.startDate.toISOString()} - ${dateRange.endDate.toISOString()}`
        );
      } else {
        // ISO日期字符串
        try {
          const start = new Date(startDate);
          const end = new Date();
          where.uploadTime = Between(start, end);
        } catch (error) {
          this.logger.warn(`无效的日期格式: ${startDate}`);
        }
      }
    }

    // 查询总数
    const total = await this.pendingPdfRepository.count({ where });

    // 查询记录
    const records = await this.pendingPdfRepository.find({
      where,
      order: {
        uploadTime: "DESC",
      },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      total,
      page,
      pageSize,
      records,
    };
  }

  /**
   * 根据ID获取单条记录
   */
  async findById(id: number): Promise<PendingPdfUpload | null> {
    return await this.pendingPdfRepository.findOne({
      where: { id },
    });
  }
}
