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
   */
  async getPendingRecords(): Promise<PendingPdfUpload[]> {
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    return await this.pendingPdfRepository.find({
      where: {
        status: PendingPdfStatus.PENDING,
      },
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
      endDate,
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

    if (startDate && endDate) {
      where.uploadTime = Between(new Date(startDate), new Date(endDate));
    } else if (startDate) {
      where.uploadTime = Between(new Date(startDate), new Date());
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
