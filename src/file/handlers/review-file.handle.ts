import { BadRequestException, Injectable } from "@nestjs/common";
import { BaseFileHandler, FileSaveConfig } from "./base-file.handler";
import { UploadFileDto } from "../dto/upload-file.dto";
import { ReviewBusinessService } from "../services/review-business.service";
import { calculateFileHash } from "../../common/utils/file-hash.util";
import * as path from "path";
import moment from "moment";

/**
 * 体检报告文件处理器
 */
@Injectable()
export class ReviewFileHandler extends BaseFileHandler {
  private readonly urlPrefix = "https://hm-dyrmyy.medicheck.com.cn/";

  constructor(private reviewBusinessService: ReviewBusinessService) {
    super();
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
   * 构建报告URL
   * @param relativePath 相对路径
   * @param fileName 文件名
   * @returns 完整的报告URL
   */
  private buildReportUrl(filePath: string): string {
    return this.urlPrefix + filePath;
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

    throw new BadRequestException("成功了");
    await this.reviewBusinessService.checkFileHashExists(fileHash);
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
    await this.reviewBusinessService.checkFileHashExists(fileHash);
    const config = this.generateFileSaveConfig(fileHash, file.originalname);
    const filePath = await this.saveFile(file, config);
    const reportUrl = this.buildReportUrl(filePath);
    const hospitalSystemApi =
      await this.reviewBusinessService.getHospitalSystemApi();
    const savedReview = await this.reviewBusinessService.createReview(
      fileHash,
      reportUrl,
      hospitalSystemApi
    );
    await this.reviewBusinessService.createOrderReview(
      order.ID,
      savedReview.ID,
      hospitalSystemApi
    );
    return filePath;
  }
}
