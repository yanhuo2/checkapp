import {
  Injectable,
  BadRequestException,
  Inject,
  forwardRef,
  Logger,
} from "@nestjs/common";
import AdmZip from "adm-zip";
import * as path from "path";
import * as fs from "fs/promises";
import iconv from "iconv-lite";
import { PdfParserService } from "../services/pdf-parser.service";
import { FileService } from "../file.service";
import {
  PdfProcessResult,
  BatchUploadResponseDto,
} from "../dto/batch-upload.dto";
import { FileType } from "../dto/upload-file.dto";
import { PendingPdfService } from "../services/pending-pdf.service";
import { ReviewBusinessService } from "../services/review-business.service";
import { calculateFileHash } from "../../common/utils/file-hash.util";
import moment from "moment";

/**
 * 批量PDF处理器
 * 支持上传文件夹、压缩包、多个PDF或单个PDF
 */
@Injectable()
export class BatchPdfHandler {
  private readonly logger = new Logger(BatchPdfHandler.name);

  constructor(
    private readonly pdfParserService: PdfParserService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    private readonly pendingPdfService: PendingPdfService,
    private readonly reviewBusinessService: ReviewBusinessService
  ) {}

  /**
   * 解码文件名（处理中文乱码）
   * @param rawName 原始文件名
   * @returns 解码后的文件名
   */
  private decodeFilename(rawName: string): string {
    try {
      // 检测是否包含乱码字符
      const hasGarbledChars = /[\u0080-\u00FF]/.test(rawName);

      if (hasGarbledChars) {
        // 尝试从 GBK 解码
        const buffer = Buffer.from(rawName, "binary");
        return iconv.decode(buffer, "gbk");
      }

      return rawName;
    } catch (error) {
      this.logger.warn(`文件名解码失败: ${rawName}`, error);
      return rawName;
    }
  }

  /**
   * 从上传的文件中提取所有PDF文件
   * @param files 上传的文件数组
   * @returns PDF文件数组（包含文件名和buffer）
   */
  private async extractPdfFiles(
    files: Express.Multer.File[]
  ): Promise<Array<{ filename: string; buffer: Buffer }>> {
    const pdfFiles: Array<{ filename: string; buffer: Buffer }> = [];

    for (const file of files) {
      const ext = path.extname(file.originalname).toLowerCase();

      if (ext === ".pdf") {
        // 直接是PDF文件，解码文件名
        const decodedName = this.decodeFilename(file.originalname);
        pdfFiles.push({
          filename: decodedName,
          buffer: file.buffer,
        });
      } else if (ext === ".zip") {
        // 是压缩包，需要解压
        try {
          const zip = new AdmZip(file.buffer);
          const zipEntries = zip.getEntries();

          for (const entry of zipEntries) {
            // 跳过目录和隐藏文件
            if (entry.isDirectory || entry.name.startsWith(".")) {
              continue;
            }

            // 解码文件名
            const decodedName = this.decodeFilename(entry.name);
            const entryExt = path.extname(decodedName).toLowerCase();

            if (entryExt === ".pdf") {
              pdfFiles.push({
                filename: decodedName,
                buffer: entry.getData(),
              });
            }
          }
        } catch (error) {
          this.logger.error(`解压文件 ${file.originalname} 失败:`, error);
        }
      } else {
        // 不支持的文件类型
        this.logger.warn(`跳过不支持的文件类型: ${file.originalname}`);
      }
    }

    return pdfFiles;
  }

  /**
   * 验证是否为PDF文件
   */
  private validatePdfFormat(filename: string): void {
    const ext = path.extname(filename).toLowerCase();
    if (ext !== ".pdf") {
      throw new BadRequestException(`文件格式错误: ${filename} 不是PDF文件`);
    }
  }

  /**
   * 保存文件到临时目录
   */
  private async savePendingFile(
    buffer: Buffer,
    fileHash: string,
    originalName: string
  ): Promise<string> {
    const date = moment().format("YYYY-MM-DD");
    const fileName = `${fileHash}${path.extname(originalName)}`;
    const relativePath = path.join("pending-review", date);
    const uploadDir = path.join(process.cwd(), "uploads", relativePath);

    // 确保目录存在
    await fs.mkdir(uploadDir, { recursive: true });

    // 构建完整的文件路径
    const filePath = path.join(uploadDir, fileName);

    // 保存文件
    await fs.writeFile(filePath, buffer);

    return path.join("uploads", relativePath, fileName);
  }

  /**
   * 处理单个PDF文件
   * @param filename 文件名
   * @param buffer PDF文件buffer
   * @returns 处理结果
   */
  private async processSinglePdf(
    filename: string,
    buffer: Buffer
  ): Promise<PdfProcessResult> {
    try {
      // 1. 验证PDF格式
      this.validatePdfFormat(filename);

      // 2. 尝试解析PDF
      const info = await this.pdfParserService.extractInfo(buffer);

      if (!info.customerName || !info.orderCode) {
        return {
          filename,
          success: false,
          customerName: info.customerName,
          orderCode: info.orderCode,
          error: "无法解析PDF：未能提取完整的姓名或订单号",
        };
      }

      // 构造文件对象
      const file: Express.Multer.File = {
        fieldname: "file",
        originalname: filename,
        encoding: "7bit",
        mimetype: "application/pdf",
        buffer: buffer,
        size: buffer.length,
        stream: null,
        destination: "",
        filename: filename,
        path: "",
      };

      const fileHash = calculateFileHash(file);

      // 3. 检查是否已经上传过review
      const existingReview =
        await this.reviewBusinessService.checkFileHashExists(fileHash);
      if (existingReview) {
        this.logger.log(`⏭️ 跳过已上传的文件: ${filename} (hash: ${fileHash})`);
        return {
          filename,
          success: false,
          customerName: info.customerName,
          orderCode: info.orderCode,
          error: "文件已上传过，无需重复上传",
        };
      }

      // 4. 检查待处理列表中是否已存在
      const existingPending =
        await this.pendingPdfService.findByFileHash(fileHash);

      // 5. 尝试验证订单和客户是否存在
      try {
        const order = await this.reviewBusinessService.validateOrderAndCustomer(
          info.orderCode,
          info.customerName
        );

        // 订单存在，正常上传
        const filePath = await this.fileService.uploadFile(file, {
          type: FileType.RREVIEW,
          customerName: info.customerName,
          orderCode: info.orderCode,
        });

        // 如果待处理列表中有记录，标记为成功
        if (existingPending) {
          await this.pendingPdfService.markAsSuccess(existingPending.id);
          this.logger.log(
            `✅ 待处理记录已匹配成功: ${filename} (ID: ${existingPending.id})`
          );
        } else {
          // 上传成功时也创建一条成功状态的记录
          // 保存文件到临时目录（用于记录）
          const pendingFilePath = await this.savePendingFile(
            buffer,
            fileHash,
            filename
          );

          // 创建成功状态的记录
          const successRecord =
            await this.pendingPdfService.createSuccessRecord({
              filename,
              filePath: pendingFilePath,
              fileHash,
              customerName: info.customerName,
              orderCode: info.orderCode,
            });

          this.logger.log(
            `✅ 创建上传成功记录: ${filename} (ID: ${successRecord.id})`
          );
        }

        return {
          filename,
          success: true,
          customerName: info.customerName,
          orderCode: info.orderCode,
          filePath,
        };
      } catch (orderError) {
        // 6. 订单或客户不存在，保存到待处理列表
        if (existingPending) {
          // 更新上传时间
          await this.pendingPdfService.updateUploadTime(existingPending.id);
          this.logger.log(
            `🔄 更新待处理记录上传时间: ${filename} (ID: ${existingPending.id})`
          );
          return {
            filename,
            success: false,
            customerName: info.customerName,
            orderCode: info.orderCode,
            error: `订单暂未同步，已更新待处理记录: ${orderError.message}`,
          };
        } else {
          // 保存文件到临时目录
          const pendingFilePath = await this.savePendingFile(
            buffer,
            fileHash,
            filename
          );

          // 创建待处理记录
          const pendingRecord = await this.pendingPdfService.create({
            filename,
            filePath: pendingFilePath,
            fileHash,
            customerName: info.customerName,
            orderCode: info.orderCode,
          });

          this.logger.log(
            `💾 保存到待处理列表: ${filename} (ID: ${pendingRecord.id})`
          );

          return {
            filename,
            success: true,
            customerName: info.customerName,
            orderCode: info.orderCode,
            message: "订单暂未同步，已保存到待处理列表，系统会自动处理",
            isPending: true,
          };
        }
      }
    } catch (error) {
      this.logger.error(`处理PDF失败: ${filename}`, error.stack);
      return {
        filename,
        success: false,
        error: error.message || "上传失败",
      };
    }
  }

  /**
   * 批量处理PDF文件
   * @param files 上传的文件数组
   * @returns 批量处理结果
   */
  async handleBatch(
    files: Express.Multer.File[]
  ): Promise<BatchUploadResponseDto> {
    if (!files || files.length === 0) {
      throw new BadRequestException("未上传任何文件");
    }

    // 提取所有PDF文件
    const pdfFiles = await this.extractPdfFiles(files);

    if (pdfFiles.length === 0) {
      throw new BadRequestException(
        "未找到任何PDF文件，请确保上传的是PDF文件或包含PDF的压缩包"
      );
    }

    // 处理所有PDF文件
    const results: PdfProcessResult[] = [];
    for (const pdfFile of pdfFiles) {
      const result = await this.processSinglePdf(
        pdfFile.filename,
        pdfFile.buffer
      );
      results.push(result);
    }

    // 统计结果
    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.length - successCount;

    return {
      total: results.length,
      successCount,
      failureCount,
      results,
    };
  }
}
