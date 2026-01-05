import { Injectable, Logger } from "@nestjs/common";
import { PendingPdfService } from "./pending-pdf.service";
import { ReviewBusinessService } from "./review-business.service";
import { FileService } from "../file.service";
import { FileType } from "../dto/upload-file.dto";
import { calculateFileHash } from "../../common/utils/file-hash.util";
import * as fs from "fs/promises";
import * as path from "path";
import moment from "moment";

/**
 * 待处理PDF处理器服务
 * 负责处理待处理的PDF上传记录
 */
@Injectable()
export class PendingPdfProcessorService {
  private readonly logger = new Logger(PendingPdfProcessorService.name);
  private readonly urlPrefix = "https://hm-dyrmyy.medicheck.com.cn/";

  constructor(
    private readonly pendingPdfService: PendingPdfService,
    private readonly reviewBusinessService: ReviewBusinessService,
    private readonly fileService: FileService
  ) {}

  /**
   * 处理单个待处理PDF记录
   */
  private async processPendingRecord(record: any): Promise<boolean> {
    try {
      this.logger.log(
        `🔄 处理待处理记录 ID:${record.id}, 订单号:${record.orderCode}, 姓名:${record.customerName}`
      );

      // 1. 检查文件是否存在
      const fileExists = await fs
        .access(record.filePath)
        .then(() => true)
        .catch(() => false);

      if (!fileExists) {
        await this.pendingPdfService.markAsFailed(
          record.id,
          "文件不存在",
          record.retryCount + 1
        );
        this.logger.warn(`⚠️ 文件不存在: ${record.filePath}`);
        return false;
      }

      // 2. 验证订单和客户
      try {
        const order = await this.reviewBusinessService.validateOrderAndCustomer(
          record.orderCode,
          record.customerName
        );

        // 3. 读取文件内容
        const fileBuffer = await fs.readFile(record.filePath);

        // 4. 构造文件对象
        const file: Express.Multer.File = {
          fieldname: "file",
          originalname: record.filename,
          encoding: "7bit",
          mimetype: "application/pdf",
          buffer: fileBuffer,
          size: fileBuffer.length,
          stream: null,
          destination: "",
          filename: record.filename,
          path: "",
        };

        const fileHash = calculateFileHash(file);

        // 5. 检查是否已经上传过
        await this.reviewBusinessService.checkFileHashExistsOrThrow(fileHash);

        // 6. 保存文件到正式目录
        const date = moment().format("YYYY-MM-DD");
        const fileName = `${fileHash}${path.extname(record.filename)}`;
        const relativePath = path.join("review", date);
        const uploadDir = path.join(process.cwd(), "uploads", relativePath);

        // 确保目录存在
        await fs.mkdir(uploadDir, { recursive: true });

        // 目标文件路径
        const targetFilePath = path.join(uploadDir, fileName);

        // 移动文件（如果源文件和目标文件不在同一位置）
        try {
          await fs.rename(record.filePath, targetFilePath);
        } catch (error) {
          // 如果rename失败（可能跨分区），则复制后删除
          await fs.copyFile(record.filePath, targetFilePath);
          await fs.unlink(record.filePath);
        }

        const filePath = path.join("uploads", relativePath, fileName);
        const reportUrl = this.urlPrefix + filePath;

        // 7. 创建Review记录
        const hospitalSystemApi =
          await this.reviewBusinessService.getHospitalSystemApi();
        const savedReview = await this.reviewBusinessService.createReview(
          fileHash,
          reportUrl,
          hospitalSystemApi
        );

        // 8. 创建订单与Review的关联
        await this.reviewBusinessService.createOrderReview(
          order.ID,
          savedReview.ID,
          hospitalSystemApi
        );

        // 9. 标记记录为成功
        await this.pendingPdfService.markAsSuccess(record.id);

        this.logger.log(
          `✅ 处理成功: ID:${record.id}, 订单号:${record.orderCode}`
        );
        return true;
      } catch (orderError) {
        // 订单验证失败，增加重试次数
        await this.pendingPdfService.markAsFailed(
          record.id,
          orderError.message,
          record.retryCount + 1
        );
        this.logger.warn(
          `⚠️ 订单验证失败: ID:${record.id}, ${orderError.message}`
        );
        return false;
      }
    } catch (error) {
      this.logger.error(
        `❌ 处理失败: ID:${record.id}, ${error.message}`,
        error.stack
      );
      await this.pendingPdfService.markAsFailed(
        record.id,
        error.message,
        record.retryCount + 1
      );
      return false;
    }
  }

  /**
   * 处理所有待处理的PDF记录
   */
  async processPendingPdfs(): Promise<{
    total: number;
    success: number;
    failed: number;
  }> {
    const startTime = Date.now();
    this.logger.log("🚀 开始处理待处理PDF记录");

    // 1. 获取所有待处理的记录
    const pendingRecords = await this.pendingPdfService.getPendingRecords();

    if (pendingRecords.length === 0) {
      this.logger.log("✅ 没有待处理的PDF记录");
      return { total: 0, success: 0, failed: 0 };
    }

    this.logger.log(`📋 找到 ${pendingRecords.length} 条待处理记录`);

    // 2. 处理每条记录
    let successCount = 0;
    let failedCount = 0;

    for (const record of pendingRecords) {
      const success = await this.processPendingRecord(record);
      if (success) {
        successCount++;
      } else {
        failedCount++;
      }
    }

    const duration = Date.now() - startTime;
    this.logger.log(
      `✅ 处理完成: 总计${pendingRecords.length}条, 成功${successCount}条, 失败${failedCount}条 (耗时: ${duration}ms)`
    );

    return {
      total: pendingRecords.length,
      success: successCount,
      failed: failedCount,
    };
  }

  /**
   * 处理过期的PDF记录
   */
  async processExpiredPdfs(): Promise<number> {
    const startTime = Date.now();
    this.logger.log("🔍 开始处理过期的PDF记录");

    // 1. 获取过期的记录（上传时间超过24小时且状态为pending）
    const expiredRecords = await this.pendingPdfService.getExpiredRecords();

    if (expiredRecords.length === 0) {
      this.logger.log("✅ 没有过期的PDF记录");
      return 0;
    }

    this.logger.log(`📋 找到 ${expiredRecords.length} 条过期记录`);

    // 2. 删除过期的PDF文件
    await this.pendingPdfService.deleteExpiredPdfFiles(expiredRecords);

    // 3. 标记记录为过期
    for (const record of expiredRecords) {
      await this.pendingPdfService.markAsExpired(record.id);
    }

    const duration = Date.now() - startTime;
    this.logger.log(
      `✅ 过期处理完成: 处理${expiredRecords.length}条记录 (耗时: ${duration}ms)`
    );

    return expiredRecords.length;
  }

  /**
   * 清理超过30天的过期文件
   */
  async cleanupOldExpiredFiles(): Promise<void> {
    const startTime = Date.now();
    this.logger.log("🧹 开始清理30天前的过期文件");

    await this.pendingPdfService.cleanupOldExpiredFiles();

    const duration = Date.now() - startTime;
    this.logger.log(`✅ 清理完成 (耗时: ${duration}ms)`);
  }

  /**
   * 统一处理所有待处理PDF任务
   * 包括：处理待处理记录、处理过期记录、清理旧文件
   * 用于定时任务和手动触发
   */
  async processAll(): Promise<{
    success: boolean;
    message: string;
    data: {
      processed: { total: number; success: number; failed: number };
      expired: number;
    };
  }> {
    const startTime = Date.now();

    try {
      // 1. 处理待处理的PDF记录
      const processResult = await this.processPendingPdfs();

      // 2. 处理过期的PDF记录
      const expiredCount = await this.processExpiredPdfs();

      // 3. 清理超过30天的过期文件
      await this.cleanupOldExpiredFiles();

      const duration = Date.now() - startTime;

      return {
        success: true,
        message: `处理完成，耗时 ${duration}ms`,
        data: {
          processed: processResult,
          expired: expiredCount,
        },
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(
        `处理失败: ${error.message}，耗时 ${duration}ms`,
        error.stack
      );
      return {
        success: false,
        message: `处理失败: ${error.message}，耗时 ${duration}ms`,
        data: {
          processed: { total: 0, success: 0, failed: 0 },
          expired: 0,
        },
      };
    }
  }
}
