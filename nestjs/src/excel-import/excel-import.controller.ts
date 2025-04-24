import {
  Controller,
  Post,
  Get,
  Body,
  UploadedFile,
  UseInterceptors,
  Res,
  HttpStatus,
  HttpException,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { Response } from 'express';
import { ExcelImportService } from './excel-import.service';
import * as fs from 'fs';
import { diskStorage } from 'multer';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

@ApiTags('excel-import')
@Controller('api/excel-import')
export class ExcelImportController {
  private readonly logger = new Logger(ExcelImportController.name);

  constructor(private readonly excelImportService: ExcelImportService) {}

  @Get('template')
  @ApiOperation({ summary: '下载Excel导入模板' })
  @ApiResponse({ status: 200, description: '成功下载模板' })
  async downloadTemplate(@Res() res: Response) {
    try {
      const templatePath =
        await this.excelImportService.generateExcelTemplate();

      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      );

      // 使用英文文件名作为默认，并添加编码后的中文文件名作为备选
      const filename = 'customer_data_template.xlsx';
      const encodedFilename = encodeURIComponent('客户数据导入模板.xlsx');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${filename}"; filename*=UTF-8''${encodedFilename}`,
      );

      const fileStream = fs.createReadStream(templatePath);
      fileStream.pipe(res);

      // 设置一个定时器，在响应结束后删除临时文件
      fileStream.on('end', () => {
        setTimeout(() => {
          try {
            if (fs.existsSync(templatePath)) {
              fs.unlinkSync(templatePath);
            }
          } catch (error) {
            console.error('删除临时文件失败:', error);
          }
        }, 1000);
      });
    } catch (error) {
      throw new HttpException(
        '生成模板失败: ' + error.message,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('upload')
  @ApiOperation({ summary: '上传Excel文件并解析' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Excel文件',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: '成功解析Excel文件' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new HttpException('未上传文件', HttpStatus.BAD_REQUEST);
    }

    try {
      const result = await this.excelImportService.parseExcelFile(file.path);

      // 直接返回服务层的结果，不做额外处理
      return result;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('import')
  @ApiOperation({ summary: '导入Excel数据到数据库' })
  @ApiResponse({ status: 200, description: '成功导入数据' })
  async importData(@Body() body: { data: any[]; overwriteExisting?: boolean }) {
    if (!body.data || !Array.isArray(body.data) || body.data.length === 0) {
      throw new HttpException('无效的数据格式', HttpStatus.BAD_REQUEST);
    }

    try {
      this.logger.debug('开始导入数据，数据条数:', body.data.length);
      this.logger.debug('导入数据示例:', JSON.stringify(body.data[0]));
      this.logger.debug('是否覆盖已存在订单:', body.overwriteExisting);

      const result = await this.excelImportService.importExcelData(
        body.data,
        body.overwriteExisting,
      );

      // 如果有冲突，返回冲突信息
      if (result.conflicts && result.conflicts.length > 0) {
        this.logger.warn('导入过程中发现冲突:', result.conflicts.length);

        // 检查冲突类型
        const conflictTypes = result.conflicts
          .map((conflict) => conflict.type)
          .filter(Boolean);
        this.logger.debug('冲突类型:', conflictTypes);

        // 检查是否是重复订单号的冲突（文件内部）
        const hasDuplicateOrderConflict = result.conflicts.some(
          (conflict) => conflict.type === 'duplicate_order',
        );

        // 检查是否是数据库中已存在订单的冲突（情况3 - 最高优先级）
        const hasExistingOrderConflict = result.conflicts.some(
          (conflict) => conflict.type === 'existing_order',
        );

        // 检查是否是相同身份证号且有HM前缀订单的冲突（情况1 - 次优先级）
        const hasExistingCustomerWithHMOrderConflict = result.conflicts.some(
          (conflict) => conflict.type === 'existing_customer_with_hm_order',
        );

        // 检查是否是批次内相同身份证号的冲突
        const hasDuplicateCustomerInBatchConflict = result.conflicts.some(
          (conflict) => conflict.type === 'duplicate_customer_in_batch',
        );

        // 先处理文件内部重复订单号的情况
        if (hasDuplicateOrderConflict || (result.code && result.code === 400)) {
          return {
            code: 400,
            message: '文件中存在重复订单号，请修复后重新上传',
            data: result,
          };
        }

        // 处理三种冲突情况
        // 只要有情况3、情况1或批次内重复，都需要进入冲突解决页面
        if (
          hasExistingOrderConflict ||
          hasExistingCustomerWithHMOrderConflict ||
          hasDuplicateCustomerInBatchConflict
        ) {
          // 返回409表示冲突，前端需要显示冲突解决页面
          return {
            code: 409,
            message: '数据导入过程中发现冲突',
            data: {
              ...result,
              // 添加冲突描述，帮助前端理解冲突类型和优先级
              conflictDescriptions: {
                existing_order:
                  '发现数据库中已存在相同订单号的记录（订单号重复，最高优先级冲突）',
                existing_customer_with_hm_order:
                  '发现数据库中已存在相同身份证号且有HM开头订单号的记录（次优先级冲突）',
                duplicate_customer_in_batch:
                  '发现本批次数据中存在重复的身份证号',
              },
              conflictPriorities: {
                // 添加冲突优先级顺序，帮助前端按重要性显示冲突
                1: 'existing_order', // 最高优先级：相同订单号
                2: 'existing_customer_with_hm_order', // 次高优先级：相同身份证号且有HM订单
                3: 'duplicate_customer_in_batch', // 最低优先级：批次内重复身份证号
              },
              conflictMessages: {
                // 前端选择覆盖现有数据时的提示信息
                existing_order:
                  '选择"覆盖现有数据"将更新订单和客户信息，不会创建新订单',
                existing_customer_with_hm_order:
                  '选择"覆盖现有数据"将更新客户信息和HM开头的订单信息',
                duplicate_customer_in_batch:
                  '选择"覆盖现有数据"将合并批次内相同身份证号的记录',
                // 前端选择保留原有数据时的提示信息
                existing_order_keep:
                  '选择"保留原有数据"将只更新客户基本信息，不更新订单信息',
                existing_customer_with_hm_order_keep:
                  '选择"保留原有数据"将只更新客户基本信息，不更新订单信息',
                duplicate_customer_in_batch_keep:
                  '选择"保留原有数据"将只处理第一条记录，跳过其他重复记录',
              },
            },
          };
        }
      }

      // 没有冲突或者用户选择覆盖已有数据
      return {
        code: 200,
        message: '数据导入成功',
        data: result,
      };
    } catch (error) {
      this.logger.error('数据导入失败:', error);

      // 返回适当的错误信息
      return {
        code: 500,
        message: `数据导入失败: ${error.message}`,
        error: error.message,
      };
    }
  }

  @Post('resolve-conflicts')
  @ApiOperation({ summary: '解决数据冲突' })
  @ApiResponse({ status: 200, description: '成功解决冲突' })
  async resolveConflicts(
    @Body()
    body: {
      conflicts: any[];
      overwriteExisting: boolean;
      allData?: any[];
    },
  ) {
    if (
      !body.conflicts ||
      !Array.isArray(body.conflicts) ||
      body.conflicts.length === 0
    ) {
      throw new HttpException('无效的冲突数据', HttpStatus.BAD_REQUEST);
    }

    try {
      // 如果选择覆盖已存在数据
      if (body.overwriteExisting) {
        this.logger.debug('用户选择覆盖已存在数据');

        // 收集所有需要导入的数据
        let dataToImport = [];

        // 如果前端提供了所有数据，则使用所有数据
        if (
          body.allData &&
          Array.isArray(body.allData) &&
          body.allData.length > 0
        ) {
          dataToImport = body.allData;
          this.logger.debug(
            '使用前端提供的所有数据进行导入，数据条数:',
            dataToImport.length,
          );
        } else {
          // 如果没有提供所有数据，则仅处理冲突数据
          dataToImport = body.conflicts.map((conflict) => conflict.new);
          this.logger.debug('仅处理冲突数据，数据条数:', dataToImport.length);
        }

        // 标记每个要处理的冲突数据类型，以便在导入时正确处理
        for (const item of dataToImport) {
          // 找到对应的冲突信息
          const conflict = body.conflicts.find(
            (c) =>
              c.new.customer_id === item.customer_id &&
              (c.new.order_code === item.order_code ||
                (!c.new.order_code && !item.order_code) ||
                // 处理冲突类型不同但是同一条数据的情况
                c.new === item),
          );

          if (conflict) {
            // 添加冲突类型标记，帮助后续处理逻辑区分不同类型
            item._conflict_type = conflict.type;
            item._existing_order_code = conflict.existing?.order_code;

            this.logger.debug('标记冲突数据:', {
              customer_id: item.customer_id,
              conflict_type: item._conflict_type,
              existing_order_code: item._existing_order_code,
            });
          }
        }

        // 使用覆盖模式导入数据
        const result = await this.excelImportService.importExcelData(
          dataToImport,
          true,
        );

        return {
          code: 200,
          message: '冲突解决完成，已覆盖现有数据',
          data: result,
        };
      } else {
        // 如果选择保留原有数据，对情况1和情况3的处理不同
        // 情况1：相同身份证号且有HM前缀订单，需要更新客户信息
        // 情况3：存在相同订单号，直接跳过

        const result = await this.excelImportService.updateConflictingCustomers(
          body.conflicts,
        );

        return {
          code: 200,
          message: '冲突解决完成，已保留原有数据',
          data: {
            success: 0, // 保留选项下无新增数据
            updated: result.updated || 0,
            failed: result.errors.length || 0,
            skipped: result.skipped || 0,
          },
        };
      }
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get('test-db')
  @ApiOperation({ summary: '测试数据库连接' })
  @ApiResponse({ status: 200, description: '数据库连接正常' })
  async testDatabase() {
    try {
      this.logger.debug('开始测试数据库连接');

      // 测试客户表
      const customerCount = await this.excelImportService.testCustomerTable();

      // 测试订单表
      const orderCount = await this.excelImportService.testOrderTable();

      // 测试体检记录表
      const examCount = await this.excelImportService.testExamTable();

      return {
        code: 200,
        message: '数据库连接正常',
        data: {
          customerCount,
          orderCount,
          examCount,
        },
      };
    } catch (error) {
      this.logger.error('测试数据库连接失败', error);
      return {
        code: 500,
        message: '数据库连接测试失败: ' + error.message,
        error: error.stack,
      };
    }
  }

  @Get('check-table')
  @ApiOperation({ summary: '检查体检记录表结构' })
  @ApiResponse({ status: 200, description: '表结构检查结果' })
  async checkPhysicalExamTable() {
    try {
      this.logger.debug('开始检查体检记录表结构');

      // 检查小写表名
      let tableInfo = [];
      let tableName = '';

      try {
        tableInfo = await this.excelImportService.checkTableStructure(
          'physical_exam_record',
        );
        tableName = 'physical_exam_record';
      } catch (error) {
        this.logger.warn('小写表名不存在，尝试大写表名');

        try {
          tableInfo = await this.excelImportService.checkTableStructure(
            'Physical_Exam_Record',
          );
          tableName = 'Physical_Exam_Record';
        } catch (error) {
          this.logger.error('体检记录表不存在');
          return {
            code: 404,
            message: '体检记录表不存在',
            data: {
              error: error.message,
            },
          };
        }
      }

      return {
        code: 200,
        message: '表结构检查成功',
        data: {
          tableName,
          structure: tableInfo,
        },
      };
    } catch (error) {
      this.logger.error('检查表结构失败', error);
      return {
        code: 500,
        message: '检查表结构失败: ' + error.message,
        error: error.stack,
      };
    }
  }
}
