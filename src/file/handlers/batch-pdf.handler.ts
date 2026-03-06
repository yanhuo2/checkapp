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
import { PdfToOrderService } from "../../order/services/pdf-to-order.service";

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
    private readonly reviewBusinessService: ReviewBusinessService,
    private readonly pdfToOrderService: PdfToOrderService,
  ) {}

  /**
   * 解码 ZIP 文件内的文件名（处理中文乱码）
   * ZIP 文件的文件名编码比较复杂，需要尝试多种编码方式
   * @param rawName ZIP 条目的原始文件名
   * @returns 解码后的文件名
   */
  private decodeZipFilename(rawName: string): string {
    try {
      // 尝试多种编码方式解码
      // 1. 首先检查是否已经是正确的UTF-8编码
      if (this.isValidUtf8(rawName)) {
        return rawName;
      }

      // 2. 尝试从 CP437 (DOS/OEM) 转换为 UTF-8
      // 这是 ZIP 文件的默认编码
      try {
        const buffer = Buffer.from(rawName, "binary");
        const decoded = iconv.decode(buffer, "cp437");
        if (this.isValidUtf8(decoded)) {
          this.logger.debug(
            `ZIP文件名从 CP437 解码成功: ${rawName} -> ${decoded}`
          );
          return decoded;
        }
      } catch (e) {
        // 继续尝试其他方法
      }

      // 3. 尝试从 GBK 解码（处理 Windows 系统的中文文件名）
      try {
        const buffer = Buffer.from(rawName, "binary");
        const decoded = iconv.decode(buffer, "gbk");
        if (this.isValidUtf8(decoded)) {
          this.logger.debug(
            `ZIP文件名从 GBK 解码成功: ${rawName} -> ${decoded}`
          );
          return decoded;
        }
      } catch (e) {
        // 继续尝试其他方法
      }

      // 4. 尝试从 latin1 (ISO-8859-1) 转换为 UTF-8
      try {
        const buffer = Buffer.from(rawName, "latin1");
        const decoded = buffer.toString("utf8");
        if (this.isValidUtf8(decoded)) {
          this.logger.debug(
            `ZIP文件名从 latin1 解码成功: ${rawName} -> ${decoded}`
          );
          return decoded;
        }
      } catch (e) {
        // 继续尝试其他方法
      }

      // 5. 如果所有方法都失败，返回原始文件名
      this.logger.warn(`ZIP文件名解码失败，使用原始文件名: ${rawName}`);
      return rawName;
    } catch (error) {
      this.logger.error(`ZIP文件名解码异常: ${rawName}`, error);
      return rawName;
    }
  }

  /**
   * 检查字符串是否为有效的 UTF-8 编码
   * @param str 待检查的字符串
   * @returns 是否为有效的 UTF-8
   */
  private isValidUtf8(str: string): boolean {
    try {
      // 检查是否包含常见的乱码字符
      const hasGarbledChars = /[\uFFFD\u0000-\u001F\u007F-\u009F]/.test(str);
      if (hasGarbledChars) {
        return false;
      }

      // 检查是否包含中文字符（如果有中文，说明解码成功）
      const hasChinese = /[\u4e00-\u9fa5]/.test(str);
      if (hasChinese) {
        return true;
      }

      // 如果没有中文但也没有乱码，认为是有效的
      return true;
    } catch (error) {
      return false;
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
        // 直接是PDF文件，文件名已在 Controller 层处理过编码
        pdfFiles.push({
          filename: file.originalname,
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

            // ZIP 文件内的文件名需要特殊处理编码
            const decodedName = this.decodeZipFilename(entry.name);
            const entryExt = path.extname(decodedName).toLowerCase();

            if (entryExt === ".pdf") {
              this.logger.debug(
                `从 ZIP 提取文件: ${entry.name} -> ${decodedName}`
              );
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

      // 2. 构造文件对象（用于计算hash）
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

      // 3. 计算文件hash
      const fileHash = calculateFileHash(file);

      // 4. 检查是否已经上传过review（无论是否启用PDF转订单功能，都要检查）
      const existingReview = await this.reviewBusinessService.checkFileHashExists(fileHash);
      if (existingReview) {
        this.logger.log(`⏭️ 跳过已上传的文件: ${filename} (hash: ${fileHash})`);
        return {
          filename,
          success: false,
          error: "文件已上传过，无需重复上传",
        };
      }

      // 5. 检查待处理列表中是否已存在
      const existingPending = await this.pendingPdfService.findByFileHash(fileHash);

      // 6. 检查是否启用PDF转订单功能
      const isPdfToOrderEnabled = await this.pdfToOrderService.isPdfToOrderEnabled();
      
      // 7. 如果启用了PDF转订单功能，使用Dify解析
      if (isPdfToOrderEnabled) {
        this.logger.log(`PDF转订单功能已启用，使用Dify解析: ${filename}`);
        const hospitalName = await this.pdfToOrderService.getSystemName(); 
        
        try {
          // 调用PDF转订单服务（传递filename参数）
          const createResult = await this.pdfToOrderService.createOrderFromPdf(
            buffer,
            hospitalName, // hospitalName
            filename   // filename
          );
          
          // 如果是重复文件，直接返回
          if (createResult.isDuplicate) {
            this.logger.log(`⏭️ PDF文件已处理过: ${filename}`);
            return {
              filename,
              success: true,
              customerName: createResult.customerName,
              orderCode: createResult.orderCode,
              message: createResult.message || '文件已处理过，返回已有订单信息',
            };
          }
          
          if (createResult.success) {
            this.logger.log(`✅ 通过Dify成功创建订单: ${filename}, 订单ID: ${createResult.orderId}`);
            
            // 订单创建成功后，尝试上传review
            try {
              const filePath = await this.fileService.uploadFile(file, {
                type: FileType.RREVIEW,
                customerName: createResult.customerName,
                orderCode: createResult.orderCode,
              });

              return {
                filename,
                success: true,
                customerName: createResult.customerName,
                orderCode: createResult.orderCode,
                filePath,
                message: '通过Dify自动解析并创建订单成功',
              };
            } catch (uploadError) {
              this.logger.error(`订单创建成功但上传review失败: ${uploadError.message}`);
              return {
                filename,
                success: true,
                customerName: createResult.customerName,
                orderCode: createResult.orderCode,
                message: `订单创建成功，但上传review失败: ${uploadError.message}`,
              };
            }
          } else {
            this.logger.warn(`通过Dify创建订单失败: ${createResult.error}`);
            return {
              filename,
              success: false,
              error: `无法解析PDF并创建订单: ${createResult.error}`,
            };
          }
        } catch (pdfToOrderError) {
          this.logger.error(`PDF转订单过程出错: ${pdfToOrderError.message}`, pdfToOrderError.stack);
          return {
            filename,
            success: false,
            error: `PDF转订单失败: ${pdfToOrderError.message}`,
          };
        }
      }

      // 8. 未启用PDF转订单功能，使用现有的解析逻辑
      this.logger.log(`使用现有解析逻辑处理: ${filename}`);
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

      // 9. 尝试验证订单和客户是否存在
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
