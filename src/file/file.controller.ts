import {
  Controller,
  Get,
  Post,
  UploadedFile,
  UploadedFiles,
  UseInterceptors,
  Body,
  Render,
  Query,
  Param,
  Res,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { FileInterceptor, FilesInterceptor } from "@nestjs/platform-express";
import { ApiTags, ApiConsumes, ApiOperation } from "@nestjs/swagger";
import { Response } from "express";
import * as path from "path";
import { FileService } from "./file.service";
import { UploadFileDto } from "./dto/upload-file.dto";
import { BatchPdfHandler } from "./handlers";
import { BatchUploadResponseDto } from "./dto/batch-upload.dto";
import { PendingPdfService } from "./services/pending-pdf.service";
import { PendingPdfProcessorService } from "./services/pending-pdf-processor.service";
import {
  PendingPdfQueryDto,
  PendingPdfQueryResponseDto,
} from "./dto/pending-pdf-query.dto";

@ApiTags("文件管理")
@Controller("file")
export class FileController {
  constructor(
    private readonly fileService: FileService,
    private readonly batchPdfHandler: BatchPdfHandler,
    private readonly pendingPdfService: PendingPdfService,
    private readonly pendingPdfProcessorService: PendingPdfProcessorService
  ) { }

  @Get("batch-upload-page")
  @Render("batch-pdf-upload")
  getBatchUploadPage() {
    return {
      title: "批量PDF上传",
    };
  }

  @Post("upload")
  @ApiOperation({ summary: "上传文件" })
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: {
        fileSize: 100 * 1024 * 1024, // 100MB
      },
      preservePath: true, // 保留文件路径
      fileFilter: (req, file, cb) => {
        // 修复中文文件名乱码问题
        // Multer 默认使用 latin1 编码解析文件名，需要转换为 UTF-8
        try {
          const originalName = Buffer.from(
            file.originalname,
            "latin1"
          ).toString("utf8");
          file.originalname = originalName;
        } catch (error) {
          // 如果转换失败，保持原文件名
          console.warn("文件名编码转换失败:", file.originalname, error);
        }
        cb(null, true);
      },
    })
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadFileDto: UploadFileDto
  ): Promise<{ path: string }> {
    const path = await this.fileService.uploadFile(file, uploadFileDto);
    return { path };
  }

  @Post("batch-upload")
  @ApiOperation({
    summary: "批量上传PDF文件",
    description:
      "支持上传多个PDF文件或包含PDF的ZIP压缩包，系统会自动提取姓名和订单号并上传",
  })
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(
    FilesInterceptor("files", 50, {
      // 最多50个文件
      limits: {
        fileSize: 100 * 1024 * 1024, // 单个文件最大100MB
      },
      preservePath: true, // 保留文件路径
      fileFilter: (req, file, cb) => {
        // 修复中文文件名乱码问题
        // Multer 默认使用 latin1 编码解析文件名，需要转换为 UTF-8
        try {
          const originalName = Buffer.from(
            file.originalname,
            "latin1"
          ).toString("utf8");
          file.originalname = originalName;
        } catch (error) {
          // 如果转换失败，保持原文件名
          console.warn("文件名编码转换失败:", file.originalname, error);
        }
        cb(null, true);
      },
    })
  )
  async batchUploadFiles(
    @UploadedFiles() files: Express.Multer.File[]
  ): Promise<BatchUploadResponseDto> {
    return await this.batchPdfHandler.handleBatch(files);
  }

  @Get("pending-pdf/query")
  @ApiOperation({ summary: "查询待处理PDF记录" })
  async queryPendingPdfs(
    @Query() queryDto: PendingPdfQueryDto
  ): Promise<PendingPdfQueryResponseDto> {
    return await this.pendingPdfService.queryRecords(queryDto);
  }

  @Get("pending-pdf/download/:id")
  @ApiOperation({ summary: "下载待处理PDF文件" })
  async downloadPendingPdf(
    @Param("id") id: string,
    @Res() res: Response
  ): Promise<void> {
    const record = await this.pendingPdfService.findById(parseInt(id));

    if (!record) {
      throw new NotFoundException(`记录ID ${id} 不存在`);
    }

    // 解析文件路径
    const fullPath = path.join(process.cwd(), record.filePath);

    // 检查文件是否存在
    const fs = require("fs");
    if (!fs.existsSync(fullPath)) {
      throw new NotFoundException(`文件不存在: ${record.filename}`);
    }

    // 设置响应头
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${encodeURIComponent(record.filename)}"`
    );

    // 发送文件
    res.sendFile(fullPath);
  }

  @Post("pending-pdf/process-manual")
  @ApiOperation({
    summary: "手动触发待处理PDF处理任务",
    description:
      "立即执行待处理PDF的处理逻辑，包括处理待处理记录、过期记录和清理旧文件",
  })
  async manualProcessPendingPdfs(): Promise<{
    success: boolean;
    message: string;
    data: {
      processed: { total: number; success: number; failed: number };
      expired: number;
    };
  }> {
    // 直接调用 Service 的统一处理方法
    return await this.pendingPdfProcessorService.processAll();
  }

  @Post("report-push")
  @ApiOperation({ summary: "接收第三方同步程序推送的体检报告PDF" })
  @ApiConsumes("multipart/form-data")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
    })
  )
  async uploadPushReport(
    @UploadedFile() file: Express.Multer.File,
    @Body("orderId") orderId: string
  ): Promise<{ path: string }> {
    if (!orderId) {
      throw new BadRequestException("orderId is required");
    }

    // 生成当前日期字符串，比如 20260303
    const now = new Date();
    const dateDir = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;

    const uploadDir = path.join(
      process.cwd(),
      "uploads",
      "exam-reports",
      dateDir
    );
    const fs = require("fs");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const finalPath = path.join(uploadDir, `${orderId}.pdf`);

    fs.writeFileSync(finalPath, file.buffer);

    return { path: `/uploads/exam-reports/${dateDir}/${orderId}.pdf` };
  }
}
