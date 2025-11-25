import {
  Controller,
  Post,
  Body,
  Get,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Query,
  Res,
  Logger,
  Req,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ParserService } from "../services/parser.service";
import { ValidatorService } from "../services/validator.service";
import { ImportService } from "../services/import.service";
import { TemplateService } from "../services/template.service";
import { ImportOptionsDto } from "../dto/import-result.dto";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { v4 as uuidv4 } from "uuid";
import { Request, Response } from "express";
import { ImportSessionBatch } from "../models/import-session-batch.model";

@Controller("excel-import-v2")
export class ExcelImportV2Controller {
  private readonly logger = new Logger(ExcelImportV2Controller.name);

  constructor(
    private readonly parserService: ParserService,
    private readonly validatorService: ValidatorService,
    private readonly importService: ImportService,
    private readonly templateService: TemplateService
  ) {}

  @Get("template")
  async getTemplate(@Res() res: Response): Promise<any> {
    try {
      const templatePath = await this.templateService.generateTemplate();

      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );

      // 使用英文文件名作为默认，并添加编码后的中文文件名作为备选
      const filename = "customer_data_template.xlsx";
      const encodedFilename = encodeURIComponent("客户数据导入模板.xlsx");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"; filename*=UTF-8''${encodedFilename}`
      );

      const fileStream = fs.createReadStream(templatePath);
      fileStream.pipe(res);

      // 设置一个定时器，在响应结束后删除临时文件
      fileStream.on("end", () => {
        setTimeout(() => {
          try {
            if (fs.existsSync(templatePath)) {
              fs.unlinkSync(templatePath);
            }
          } catch (error) {
            this.logger.error("删除临时文件失败:", error);
          }
        }, 1000);
      });
    } catch (error) {
      this.logger.error(`生成模板失败: ${error.message}`, error.stack);
      throw new BadRequestException(`生成模板失败: ${error.message}`);
    }
  }

  @Post("parse")
  @UseInterceptors(FileInterceptor("file"))
  async parseExcel(@UploadedFile() file: Express.Multer.File): Promise<any> {
    this.logger.log("收到文件解析请求");

    if (!file) {
      this.logger.error("未上传Excel文件");
      throw new BadRequestException("未上传Excel文件");
    }

    this.logger.log(`文件名: ${file.originalname}, 大小: ${file.size} 字节`);

    // 检查文件类型
    if (!file.originalname.match(/\.(xlsx|xls)$/)) {
      this.logger.error(`不支持的文件类型: ${file.originalname}`);
      throw new BadRequestException("只支持Excel文件格式(.xlsx/.xls)");
    }

    // 保存文件到临时目录
    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, `excel-import-${uuidv4()}.xlsx`);

    try {
      this.logger.log(`保存上传文件到临时目录: ${tempFilePath}`);
      fs.writeFileSync(tempFilePath, file.buffer);

      // 解析Excel文件
      this.logger.log("开始调用解析服务");
      const parseResult = await this.parserService.parseFile(tempFilePath);
      this.logger.log(
        `解析完成，状态码: ${parseResult.code}, 消息: ${parseResult.message}`
      );

      // 验证数据格式
      if (
        parseResult.code === 200 &&
        parseResult.data.preview &&
        parseResult.data.preview.length > 0
      ) {
        this.logger.log(
          `解析成功，共 ${parseResult.data.preview.length} 条数据`
        );

        // 将preview重命名为rows以匹配前端期望的结构
        parseResult.data.rows = parseResult.data.preview;
        delete parseResult.data.preview;

        this.logger.log("开始验证数据");
        const validationResult = this.validatorService.validateData(
          parseResult.data.rows
        );

        parseResult.data.validationErrors = validationResult.errors;

        if (validationResult.errors.length > 0) {
          this.logger.warn(
            `数据验证发现 ${validationResult.errors.length} 个错误`
          );
        }

        if (validationResult.duplicateOrders.length > 0) {
          this.logger.warn(
            `发现 ${validationResult.duplicateOrders.length} 个重复订单号`
          );
          parseResult.code = 400;
          parseResult.message = "文件中存在订单号重复";
          parseResult.data.conflicts = validationResult.duplicateOrders;
        }

        if (validationResult.invalidHMPrefixOrders.length > 0) {
          this.logger.warn(
            `发现 ${validationResult.invalidHMPrefixOrders.length} 个不合法的HM前缀订单号`
          );
          parseResult.code = 400;
          parseResult.message = "文件中存在不合法的HM前缀订单号";
          if (!parseResult.data.conflicts) {
            parseResult.data.conflicts = validationResult.invalidHMPrefixOrders;
          } else {
            parseResult.data.conflicts.push(
              ...validationResult.invalidHMPrefixOrders
            );
          }
        }

        if (validationResult.duplicateCustomersByNamePhone.length > 0) {
          this.logger.warn(
            `发现 ${validationResult.duplicateCustomersByNamePhone.length} 个基于姓名+电话的重复客户`
          );
          parseResult.code = 400;
          parseResult.message = "文件中存在基于姓名+电话号码的重复客户";
          if (!parseResult.data.conflicts) {
            parseResult.data.conflicts =
              validationResult.duplicateCustomersByNamePhone;
          } else {
            parseResult.data.conflicts.push(
              ...validationResult.duplicateCustomersByNamePhone
            );
          }
        }

        // 进行数据库重复检测
        this.logger.log("开始进行数据库重复检测");
        try {
          const dbConflicts = await this.importService.detectConflicts(
            parseResult.data.rows
          );
          if (dbConflicts && dbConflicts.length > 0) {
            this.logger.warn(`发现 ${dbConflicts.length} 个数据库重复冲突`);
            if (!parseResult.data.conflicts) {
              parseResult.data.conflicts = dbConflicts;
            } else {
              parseResult.data.conflicts.push(...dbConflicts);
            }
            // 如果有数据库冲突，设置状态码为409（冲突）
            if (parseResult.code === 200) {
              parseResult.code = 409;
              parseResult.message = "检测到数据库重复冲突";
            }
          }
        } catch (dbError) {
          this.logger.error(
            `数据库重复检测失败: ${dbError.message}`,
            dbError.stack
          );
          // 数据库检测失败不影响解析，继续处理
        }
      } else {
        this.logger.warn(`解析结果不成功或无数据: ${parseResult.message}`);
      }

      return parseResult;
    } catch (error) {
      this.logger.error(`解析Excel文件失败: ${error.message}`, error.stack);

      // 清理临时文件
      try {
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
          this.logger.log(`错误处理中：临时文件已删除: ${tempFilePath}`);
        }
      } catch (cleanupError) {
        this.logger.warn(
          `错误处理中：删除临时文件失败: ${cleanupError.message}`
        );
      }

      throw new BadRequestException(`解析Excel文件失败: ${error.message}`);
    }
  }

  @Post("import")
  async importExcel(
    @Body("data") data: any[],
    @Body("options") options: ImportOptionsDto,
    @Req() req: Request
  ): Promise<any> {
    this.logger.log("接收到导入请求，数据条数:", data?.length);
    this.logger.log("导入选项:", options);

    if (!data) {
      this.logger.error("导入数据为空");
      throw new BadRequestException("数据不能为空");
    }

    if (!Array.isArray(data)) {
      this.logger.error("导入数据不是数组格式:", typeof data);
      throw new BadRequestException("数据格式错误，应为数组");
    }

    if (data.length === 0) {
      this.logger.error("导入数据数组为空");
      throw new BadRequestException("数据不能为空");
    }

    // 打印第一条数据作为示例
    this.logger.log("导入数据示例 (第一条):", JSON.stringify(data[0]));

    // 设置默认选项
    const overwriteExisting = options?.overwriteExisting === true;
    this.logger.log("覆盖模式:", overwriteExisting);

    try {
      // 调用导入服务
      this.logger.log("开始导入数据到数据库");
      const result = await this.importService.importData(
        data,
        overwriteExisting
      );
      if (
        result.code === 200 &&
        result.data?.customerSummaries &&
        result.data.customerSummaries.length > 0
      ) {
        const batchId = uuidv4();
        const sessionBatch: ImportSessionBatch = {
          batchId,
          createdAt: Date.now(),
          customers: result.data.customerSummaries,
        };
        req.session.lastImportBatch = sessionBatch;
        result.data.batchId = batchId;
      }
      this.logger.log("导入结果:", result);
      return result;
    } catch (error) {
      this.logger.error("导入过程中出错:", error);
      throw new BadRequestException(`导入失败: ${error.message}`);
    }
  }

  /**
   * 获取最近一次导入批次的客户数据
   */
  @Get("recent-customers")
  async getRecentCustomers(
    @Req() req: Request,
    @Query("batchId") batchId?: string
  ): Promise<any> {
    const sessionBatch = req.session.lastImportBatch;
    if (!sessionBatch) {
      throw new BadRequestException("暂无可用的导入批次");
    }
    if (batchId && sessionBatch.batchId !== batchId) {
      throw new BadRequestException("导入批次已过期，请重新导入");
    }
    return {
      code: 200,
      message: "获取导入客户成功",
      data: sessionBatch,
    };
  }

  @Post("test-duplicate-detection")
  async testDuplicateDetection(
    @Body("name") name: string,
    @Body("phone") phone: string
  ): Promise<any> {
    try {
      this.logger.log(`测试重复检测: ${name} + ${phone}`);
      const result = await this.importService.testDuplicateDetection(
        this.importService["dataSource"].manager,
        name,
        phone
      );
      this.logger.log(`重复检测结果: ${result.message}`);
      return {
        code: 200,
        message: "重复检测测试完成",
        data: result,
      };
    } catch (error) {
      this.logger.error(`重复检测测试失败: ${error.message}`, error.stack);
      throw new BadRequestException(`重复检测测试失败: ${error.message}`);
    }
  }
}
