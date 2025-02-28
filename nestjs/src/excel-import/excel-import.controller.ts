import { Controller, Post, Get, Body, UploadedFile, UseInterceptors, Res, HttpStatus, HttpException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { Response } from 'express';
import { ExcelImportService } from './excel-import.service';
import * as fs from 'fs';

@ApiTags('excel-import')
@Controller('api/excel-import')
export class ExcelImportController {
  constructor(private readonly excelImportService: ExcelImportService) {}

  @Get('template')
  @ApiOperation({ summary: '下载Excel导入模板' })
  @ApiResponse({ status: 200, description: '成功下载模板' })
  async downloadTemplate(@Res() res: Response) {
    try {
      const templatePath = await this.excelImportService.generateExcelTemplate();
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      
      // 使用英文文件名作为默认，并添加编码后的中文文件名作为备选
      const filename = 'customer_data_template.xlsx';
      const encodedFilename = encodeURIComponent('客户数据导入模板.xlsx');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"; filename*=UTF-8''${encodedFilename}`);
      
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
      throw new HttpException('生成模板失败: ' + error.message, HttpStatus.INTERNAL_SERVER_ERROR);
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
          description: 'Excel文件'
        }
      }
    }
  })
  @ApiResponse({ status: 200, description: '成功解析Excel文件' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new HttpException('未上传文件', HttpStatus.BAD_REQUEST);
    }

    try {
      const data = await this.excelImportService.parseExcelFile(file.path);
      return {
        code: 200,
        message: '成功解析Excel文件',
        data: {
          total: data.length,
          preview: data.slice(0, 5) // 返回前5条数据作为预览
        }
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
    }
  }

  @Post('import')
  @ApiOperation({ summary: '导入Excel数据到数据库' })
  @ApiResponse({ status: 200, description: '成功导入数据' })
  async importData(@Body() body: { data: any[] }) {
    if (!body.data || !Array.isArray(body.data) || body.data.length === 0) {
      throw new HttpException('无效的数据格式', HttpStatus.BAD_REQUEST);
    }

    try {
      const result = await this.excelImportService.importExcelData(body.data);
      return {
        code: 200,
        message: '数据导入处理完成',
        data: result
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Post('resolve-conflicts')
  @ApiOperation({ summary: '解决数据冲突' })
  @ApiResponse({ status: 200, description: '成功解决冲突' })
  async resolveConflicts(@Body() body: { conflicts: any[] }) {
    if (!body.conflicts || !Array.isArray(body.conflicts) || body.conflicts.length === 0) {
      throw new HttpException('无效的冲突数据', HttpStatus.BAD_REQUEST);
    }

    try {
      const result = await this.excelImportService.updateConflictingCustomers(body.conflicts);
      return {
        code: 200,
        message: '冲突解决完成',
        data: result
      };
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
} 