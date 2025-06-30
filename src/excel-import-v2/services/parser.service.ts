import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as Excel from 'exceljs';
import { ExcelRowDto } from '../dto/excel-row.dto';
import { ParseResultDto } from '../dto/import-result.dto';

@Injectable()
export class ParserService {
  private readonly logger = new Logger(ParserService.name);

  /**
   * 解析上传的Excel文件
   * @param filePath Excel文件路径
   * @returns 解析结果
   */
  async parseFile(filePath: string): Promise<ParseResultDto> {
    try {
      this.logger.log(`解析Excel文件: ${filePath}`);
      
      const workbook = new Excel.Workbook();
      await workbook.xlsx.readFile(filePath);

      const worksheet = workbook.getWorksheet(1);
      if (!worksheet) {
        this.logger.error('Excel文件中没有找到工作表');
        return {
          code: 400,
          message: 'Excel文件格式错误：没有找到工作表',
          data: {
            total: 0,
            preview: [],
            validationErrors: ['Excel文件格式错误：没有找到工作表'],
            conflicts: [],
          },
        };
      }

      const data: ExcelRowDto[] = [];

      // 中文表头到英文字段的映射
      const headerMapping = {
        身份证号: 'customer_id',
        姓名: 'name',
        电话: 'phone',
        性别: 'gender',
        出生日期: 'birthday',
        订单号: 'order_code',
        订单时间: 'order_time',
        订单类型: 'order_type',
        团检组ID: 'check_group_id',
        团检组名称: 'check_group_name',
        套餐ID: 'pkg_id',
        套餐名称: 'pkg_name',
        体检日期: 'exam_date',
        '身高(cm)': 'height',
        '体重(kg)': 'weight',
        '胸围(cm)': 'bust',
        '腰围(cm)': 'waist',
        '臀围(cm)': 'hip',
        '收缩压(mmHg)': 'systolic_pressure',
        '舒张压(mmHg)': 'diastolic_pressure',
        诊断代码: 'diagnosis_code',
        诊断名称: 'diagnosis_name',
        总结建议: 'summary_advise',
        咨询建议: 'consult_advise',
      };

      // 获取表头
      const headers = [];
      worksheet.getRow(1).eachCell((cell, colNumber) => {
        // 移除表头中的星号
        const headerText = cell.value.toString().replace('*', '');
        // 使用映射转换为英文字段名，如果没有映射则保持原样
        headers[colNumber - 1] = headerMapping[headerText] || headerText;
      });

      this.logger.debug('表头:', headers);

      if (headers.length === 0) {
        this.logger.error('Excel文件中没有找到有效的表头');
        return {
          code: 400,
          message: 'Excel文件格式错误：没有找到有效的表头',
          data: {
            total: 0,
            preview: [],
            validationErrors: ['Excel文件格式错误：没有找到有效的表头'],
            conflicts: [],
          },
        };
      }

      // 读取数据行
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1) {
          // 跳过表头
          const rowData: any = {};
          row.eachCell((cell, colNumber) => {
            const header = headers[colNumber - 1];
            let value = cell.value;

            // 处理日期类型
            if (value && typeof value === 'object' && 'toISOString' in value) {
              // 对于订单时间，保留完整的日期时间信息
              if (header === 'order_time') {
                value = value.toISOString(); // 保留完整的ISO格式日期时间
              } else {
                // 其他日期字段依然只保留日期部分
                value = value.toISOString().split('T')[0]; // 转换为 YYYY-MM-DD 格式
              }
            }

            rowData[header] = value;
          });
          data.push(rowData);
        }
      });

      this.logger.debug(`解析到 ${data.length} 条数据`);

      // 删除临时文件
      fs.unlinkSync(filePath);

      if (data.length === 0) {
        this.logger.error('Excel文件中没有找到有效的数据行');
        return {
          code: 400,
          message: 'Excel文件格式错误：没有找到有效的数据',
          data: {
            total: 0,
            preview: [],
            validationErrors: ['Excel文件中没有找到有效的数据行'],
            conflicts: [],
          },
        };
      }

      // 返回解析结果
      return {
        code: 200,
        message: '成功解析Excel文件',
        data: {
          total: data.length,
          preview: data,
          validationErrors: [],
          conflicts: [],
        },
      };
    } catch (error) {
      this.logger.error('解析Excel文件失败', error);
      return {
        code: 500,
        message: '解析Excel文件失败: ' + error.message,
        data: {
          total: 0,
          preview: [],
          validationErrors: [error.message],
          conflicts: [],
        },
      };
    }
  }
} 