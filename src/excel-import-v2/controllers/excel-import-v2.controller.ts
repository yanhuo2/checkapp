import { 
  Controller, 
  Post, 
  Body, 
  Get, 
  UseInterceptors, 
  UploadedFile, 
  BadRequestException,
  Query,
  Res
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ParserService } from '../services/parser.service';
import { ValidatorService } from '../services/validator.service';
import { ImportService } from '../services/import.service';
import { TemplateService } from '../services/template.service';
import { ImportOptionsDto } from '../dto/import-result.dto';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { v4 as uuidv4 } from 'uuid';
import { Response } from 'express';

@Controller('excel-import-v2')
export class ExcelImportV2Controller {
  constructor(
    private readonly parserService: ParserService,
    private readonly validatorService: ValidatorService,
    private readonly importService: ImportService,
    private readonly templateService: TemplateService,
  ) {}

  @Get('template')
  async getTemplate(@Res() res: Response): Promise<any> {
    try {
      const templatePath = await this.templateService.generateTemplate();
      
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
      throw new BadRequestException(`生成模板失败: ${error.message}`);
    }
  }

  @Post('parse')
  @UseInterceptors(FileInterceptor('file'))
  async parseExcel(@UploadedFile() file: Express.Multer.File): Promise<any> {
    if (!file) {
      throw new BadRequestException('未上传Excel文件');
    }

    // 检查文件类型
    if (!file.originalname.match(/\.(xlsx|xls)$/)) {
      throw new BadRequestException('只支持Excel文件格式(.xlsx/.xls)');
    }

    // 保存文件到临时目录
    const tempDir = os.tmpdir();
    const tempFilePath = path.join(tempDir, `excel-import-${uuidv4()}.xlsx`);
    
    try {
      fs.writeFileSync(tempFilePath, file.buffer);
      
      // 解析Excel文件
      const parseResult = await this.parserService.parseFile(tempFilePath);
      
      // 验证数据格式
      if (parseResult.code === 200 && parseResult.data.preview.length > 0) {
        // 将preview重命名为rows以匹配前端期望的结构
        parseResult.data.rows = parseResult.data.preview;
        delete parseResult.data.preview;
        
        const validationResult = this.validatorService.validateData(parseResult.data.rows);
        
        parseResult.data.validationErrors = validationResult.errors;
        
        if (validationResult.duplicateOrders.length > 0) {
          parseResult.code = 400;
          parseResult.message = '文件中存在订单号重复';
          parseResult.data.conflicts = validationResult.duplicateOrders;
        }
        
        if (validationResult.invalidHMPrefixOrders.length > 0) {
          parseResult.code = 400;
          parseResult.message = '文件中存在不合法的HM前缀订单号';
          if (!parseResult.data.conflicts) {
            parseResult.data.conflicts = validationResult.invalidHMPrefixOrders;
          } else {
            parseResult.data.conflicts.push(...validationResult.invalidHMPrefixOrders);
          }
        }
      }
      
      return parseResult;
    } catch (error) {
      // 清理临时文件
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
      
      throw new BadRequestException(`解析Excel文件失败: ${error.message}`);
    }
  }

  @Post('import')
  async importExcel(
    @Body('data') data: any[],
    @Body('options') options: ImportOptionsDto,
  ): Promise<any> {
    console.log('接收到导入请求，数据条数:', data?.length);
    console.log('导入选项:', options);
    
    if (!data) {
      console.error('导入数据为空');
      throw new BadRequestException('数据不能为空');
    }
    
    if (!Array.isArray(data)) {
      console.error('导入数据不是数组格式:', typeof data);
      throw new BadRequestException('数据格式错误，应为数组');
    }
    
    if (data.length === 0) {
      console.error('导入数据数组为空');
      throw new BadRequestException('数据不能为空');
    }

    // 打印第一条数据作为示例
    console.log('导入数据示例 (第一条):', JSON.stringify(data[0]));

    // 设置默认选项
    const overwriteExisting = options?.overwriteExisting === true;
    console.log('覆盖模式:', overwriteExisting);
    
    try {
      // 调用导入服务
      const result = await this.importService.importData(data, overwriteExisting);
      console.log('导入结果:', result);
      return result;
    } catch (error) {
      console.error('导入过程中出错:', error);
      throw new BadRequestException(`导入失败: ${error.message}`);
    }
  }
} 