import { BadRequestException, Injectable } from "@nestjs/common";
import { BaseFileHandler, FileSaveConfig } from "./base-file.handler";
import { UploadFileDto } from "../dto/upload-file.dto";
import { ReviewBusinessService } from "../services/review-business.service";
import { calculateFileHash } from "../../common/utils/file-hash.util";
import { SystemConfigService } from "../../system-config/system-config.service";
import { ReviewEntity } from "../../data-sync/entities/review.entity";
import { HospitalSystemApi } from "../../hospital/entities/hospital-system-api.entity";
import * as path from "path";
import moment from "moment";

/**
 * 体检报告文件处理器
 */
@Injectable()
export class ReviewFileHandler extends BaseFileHandler {
  private baseUrl: string | null = null;

  constructor(
    private reviewBusinessService: ReviewBusinessService,
    private systemConfigService: SystemConfigService
  ) {
    super();
  }

  /**
   * 获取基础URL（从SystemConfig表读取）
   */
  private async getBaseUrl(): Promise<string> {
    if (!this.baseUrl) {
      const configValue = await this.systemConfigService.getConfigValue(
        "system.base_origin_url"
      );
      this.baseUrl = configValue || "";
    }
    return this.baseUrl;
  }

  /**
   * 构建报告URL
   * @param filePath 文件相对路径
   * @returns 完整的报告URL
   */
  private async buildReportUrl(filePath: string): Promise<string> {
    const baseUrl = await this.getBaseUrl();
    if (!baseUrl) {
      // 确保路径使用正斜杠
      return filePath.replace(/\\/g, "/");
    }

    // 规范化baseUrl：移除结尾的/
    const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");

    // 规范化filePath：确保使用正斜杠，并确保开头有/
    const normalizedFilePath = filePath.replace(/\\/g, "/");
    const pathWithSlash = normalizedFilePath.startsWith("/")
      ? normalizedFilePath
      : `/${normalizedFilePath}`;

    return normalizedBaseUrl + pathWithSlash;
  }

  /**
   * 验证必填参数
   * @param uploadFileDto 上传文件DTO
   */
  protected validateParams(uploadFileDto: UploadFileDto): void {
    if (!uploadFileDto.customerName || !uploadFileDto.orderCode) {
      throw new BadRequestException("用户名/订单号必填");
    }
  }

  /**
   * 生成文件保存路径
   * @param fileHash 文件hash值
   * @param originalName 原始文件名
   * @returns 文件保存配置
   */
  private generateFileSaveConfig(
    fileHash: string,
    originalName: string
  ): FileSaveConfig {
    const date = moment().format("YYYY-MM-DD");
    const fileName = `${fileHash}${path.extname(originalName)}`;
    const relativePath = path.join("review", date);
    return {
      fileName,
      relativePath,
    };
  }

  /**
   * 获取文件保存配置
   * @param file 文件对象
   * @param uploadFileDto 上传文件DTO
   * @returns 文件保存配置
   */
  protected async getFileSaveConfig(
    file: Express.Multer.File,
    uploadFileDto: UploadFileDto
  ): Promise<FileSaveConfig> {
    const { orderCode, customerName } = uploadFileDto;
    const fileHash = calculateFileHash(file);
    await this.reviewBusinessService.validateOrderAndCustomer(
      orderCode,
      customerName
    );
    // 移除hash检查，由handle方法中的getOrCreateReview处理
    return this.generateFileSaveConfig(fileHash, file.originalname);
  }

  /**
   * 处理体检报告文件
   * @param file 文件对象
   * @param uploadFileDto 上传文件DTO
   * @returns 文件路径
   */
  async handle(
    file: Express.Multer.File,
    uploadFileDto: UploadFileDto
  ): Promise<string> {
    this.validateParams(uploadFileDto);
    const { orderCode, customerName } = uploadFileDto;
    const fileHash = calculateFileHash(file);
    const order = await this.reviewBusinessService.validateOrderAndCustomer(
      orderCode,
      customerName
    );
    const hospitalSystemApi =
      await this.reviewBusinessService.getHospitalSystemApi();

    // 先检查哈希是否存在
    const existingReview = await this.reviewBusinessService.findReviewByHash(fileHash);

    let review: ReviewEntity;
    if (existingReview) {
      // 哈希已存在，更新 reportUrl
      const config = this.generateFileSaveConfig(fileHash, file.originalname);
      const filePath = this.buildFilePath(config);
      const reportUrl = await this.buildReportUrl(filePath);
      existingReview.reportUrl = reportUrl;
      existingReview.generateDateTime = new Date();
      review = await this.reviewBusinessService.saveReview(existingReview);
    } else {
      // 哈希不存在，保存文件并创建 Review
      const config = this.generateFileSaveConfig(fileHash, file.originalname);
      const filePath = await this.saveFile(file, config);
      const reportUrl = await this.buildReportUrl(filePath);
      review = await this.reviewBusinessService.getOrCreateReview(
        fileHash,
        reportUrl,
        hospitalSystemApi
      );
    }

    // 确保订单与 Review 关联
    await this.ensureOrderReviewLink(order.ID, review.ID, hospitalSystemApi);

    return this.buildFilePath(this.generateFileSaveConfig(fileHash, file.originalname));
  }

  /**
   * 构建文件路径
   * @param config 文件保存配置
   * @returns 文件路径
   */
  private buildFilePath(config: FileSaveConfig): string {
    return require('path').join("uploads", config.relativePath, config.fileName).replace(/\\/g, "/");
  }

  /**
   * 确保订单与 Review 关联
   * @param orderId 订单ID
   * @param reviewId Review ID
   * @param hospitalSystemApi 医院系统API配置
   */
  private async ensureOrderReviewLink(
    orderId: number,
    reviewId: number,
    hospitalSystemApi: HospitalSystemApi
  ): Promise<void> {
    const exists = await this.reviewBusinessService.isOrderReviewExists(orderId, reviewId);
    if (!exists) {
      await this.reviewBusinessService.createOrderReview(orderId, reviewId, hospitalSystemApi);
    }
  }
}
