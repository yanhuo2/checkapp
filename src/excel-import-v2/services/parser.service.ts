import { Injectable, Logger } from "@nestjs/common";
import * as fs from "fs";
import * as Excel from "exceljs";
import { ExcelRowDto } from "../dto/excel-row.dto";
import { ParseResultDto } from "../dto/import-result.dto";

@Injectable()
export class ParserService {
  private readonly logger = new Logger(ParserService.name);
  private readonly textColumns: ReadonlySet<string> = new Set([
    "name",
    "phone",
    "remark",
    "customer_id",
    "gender",
    "order_code",
    "order_type",
    "check_group_id",
    "check_group_name",
    "pkg_id",
    "pkg_name",
    "diagnosis_code",
    "diagnosis_name",
    "summary_advise",
    "consult_advise",
  ]);

  /**
   * 解析上传的Excel文件
   * @param filePath Excel文件路径
   * @returns 解析结果
   */
  async parseFile(filePath: string): Promise<ParseResultDto> {
    try {
      this.logger.log(`开始解析Excel文件: ${filePath}`);
      
      // 检查文件是否存在
      if (!fs.existsSync(filePath)) {
        this.logger.error(`文件不存在: ${filePath}`);
        return {
          code: 400,
          message: '文件不存在或无法访问',
          data: {
            total: 0,
            preview: [],
            validationErrors: ['文件不存在或无法访问'],
            conflicts: [],
          },
        };
      }
      
      // 检查文件大小
      const stats = fs.statSync(filePath);
      this.logger.log(`文件大小: ${stats.size} 字节`);
      if (stats.size === 0) {
        this.logger.error('文件为空');
        return {
          code: 400,
          message: '上传的文件为空',
          data: {
            total: 0,
            preview: [],
            validationErrors: ['上传的文件为空'],
            conflicts: [],
          },
        };
      }
      
      const workbook = new Excel.Workbook();
      this.logger.log('开始读取Excel文件...');
      
      try {
        // 设置读取选项
        await workbook.xlsx.readFile(filePath);
      } catch (readError) {
        this.logger.error(`读取Excel文件失败: ${readError.message}`, readError.stack);
        // 尝试清理临时文件
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (cleanupError) {
          this.logger.warn(`清理临时文件失败: ${cleanupError.message}`);
        }
        
        return {
          code: 400,
          message: `Excel文件格式错误: ${readError.message}`,
          data: {
            total: 0,
            preview: [],
            validationErrors: [`Excel文件格式错误: ${readError.message}`],
            conflicts: [],
          },
        };
      }
      
      this.logger.log('Excel文件读取成功，开始处理工作表');
      const worksheet = workbook.getWorksheet(1);
      if (!worksheet) {
        this.logger.error('Excel文件中没有找到工作表');
        
        // 清理临时文件
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (cleanupError) {
          this.logger.warn(`清理临时文件失败: ${cleanupError.message}`);
        }
        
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
        姓名: "name",
        电话: "phone",
        备注: "remark",
        身份证号: "customer_id",
        性别: "gender",
        出生日期: "birthday",
        订单号: "order_code",
        订单时间: "order_time",
        订单类型: "order_type",
        团检组ID: "check_group_id",
        团检组名称: "check_group_name",
        套餐ID: "pkg_id",
        套餐名称: "pkg_name",
        体检日期: "exam_date",
        "身高(cm)": "height",
        "体重(kg)": "weight",
        "胸围(cm)": "bust",
        "腰围(cm)": "waist",
        "臀围(cm)": "hip",
        "收缩压(mmHg)": "systolic_pressure",
        "舒张压(mmHg)": "diastolic_pressure",
        诊断代码: "diagnosis_code",
        诊断名称: "diagnosis_name",
        总结建议: "summary_advise",
        咨询建议: "consult_advise",
      };

      // 获取表头
      this.logger.log('开始处理表头');
      const headers = [];
      try {
        const headerRow = worksheet.getRow(1);
        if (!headerRow || !headerRow.cellCount) {
          throw new Error('无法获取表头行或表头行为空');
        }
        
        headerRow.eachCell((cell, colNumber) => {
          if (!cell || !cell.value) {
            this.logger.warn(`表头第${colNumber}列为空`);
            return;
          }
          
          // 移除表头中的星号
          const headerText = cell.value.toString().replace("*", "");
          // 使用映射转换为英文字段名，如果没有映射则保持原样
          headers[colNumber - 1] = headerMapping[headerText] || headerText;
          this.logger.debug(`表头映射: ${headerText} -> ${headers[colNumber - 1]}`);
        });
      } catch (headerError) {
        this.logger.error(`处理表头时出错: ${headerError.message}`, headerError.stack);
        
        // 清理临时文件
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (cleanupError) {
          this.logger.warn(`清理临时文件失败: ${cleanupError.message}`);
        }
        
        return {
          code: 400,
          message: `处理表头时出错: ${headerError.message}`,
          data: {
            total: 0,
            preview: [],
            validationErrors: [`处理表头时出错: ${headerError.message}`],
            conflicts: [],
          },
        };
      }

      this.logger.debug('表头处理完成:', headers);

      if (headers.length === 0) {
        this.logger.error('Excel文件中没有找到有效的表头');
        
        // 清理临时文件
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (cleanupError) {
          this.logger.warn(`清理临时文件失败: ${cleanupError.message}`);
        }
        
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
      this.logger.log('开始处理数据行');
      try {
        // 限制最大行数，避免处理过大的文件
        const maxRows = 5000;
        let rowCount = 0;
        
        worksheet.eachRow((row, rowNumber) => {
          if (rowNumber > 1 && rowCount < maxRows) { // 跳过表头，限制最大行数
            rowCount++;
            // 跳过表头
            const rowData: any = {};
            row.eachCell((cell, colNumber) => {
              const header = headers[colNumber - 1];
              if (!header) {
                this.logger.warn(`第${rowNumber}行第${colNumber}列没有对应的表头`);
                return;
              }
              
              let value = cell.value;

              // 处理日期类型
              if (value && typeof value === 'object' && 'toISOString' in value) {
                try {
                  // 对于订单时间，保留完整的日期时间信息
                  if (header === 'order_time') {
                    value = value.toISOString(); // 保留完整的ISO格式日期时间
                  } else {
                    // 其他日期字段依然只保留日期部分
                    value = value.toISOString().split('T')[0]; // 转换为 YYYY-MM-DD 格式
                  }
                } catch (dateError) {
                  this.logger.warn(`第${rowNumber}行第${colNumber}列日期格式转换失败: ${dateError.message}`);
                  value = null;
                }
              }

              rowData[header] = this.normalizeCellValue(
                header,
                value,
                typeof cell.text === "string" ? cell.text : null
              );
            });
            
            // 只有当行数据不为空时才添加
            if (Object.keys(rowData).length > 0) {
              data.push(rowData);
            }
          }
        });
        
        if (rowCount >= maxRows) {
          this.logger.warn(`文件行数超过限制 (${maxRows})，仅处理前 ${maxRows} 行`);
        }
      } catch (rowError) {
        this.logger.error(`处理数据行时出错: ${rowError.message}`, rowError.stack);
        
        // 清理临时文件
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
          }
        } catch (cleanupError) {
          this.logger.warn(`清理临时文件失败: ${cleanupError.message}`);
        }
        
        return {
          code: 400,
          message: `处理数据行时出错: ${rowError.message}`,
          data: {
            total: 0,
            preview: [],
            validationErrors: [`处理数据行时出错: ${rowError.message}`],
            conflicts: [],
          },
        };
      }

      this.logger.log(`成功解析到 ${data.length} 条数据`);

      // 删除临时文件
      try {
        fs.unlinkSync(filePath);
        this.logger.log(`临时文件已删除: ${filePath}`);
      } catch (unlinkError) {
        this.logger.warn(`删除临时文件失败: ${unlinkError.message}`, unlinkError.stack);
        // 删除失败不影响后续流程
      }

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
      this.logger.log('Excel文件解析完成，返回结果');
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
      this.logger.error(`解析Excel文件失败: ${error.message}`, error.stack);
      
      // 尝试清理临时文件
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          this.logger.log(`错误处理中：临时文件已删除: ${filePath}`);
        }
      } catch (cleanupError) {
        this.logger.warn(`错误处理中：删除临时文件失败: ${cleanupError.message}`);
      }
      
      return {
        code: 500,
        message: `解析Excel文件失败: ${error.message}`,
        data: {
          total: 0,
          preview: [],
          validationErrors: [error.message],
          conflicts: [],
        },
      };
    }
  }

  /**
   * 将单元格值标准化为字符串或原始值
   * @param header 字段名
   * @param rawValue 原始值
   * @param textValue 单元格显示文本
   * @returns 格式化后的值
   */
  private normalizeCellValue(
    header: string,
    rawValue: Excel.CellValue,
    textValue: string | null
  ): Excel.CellValue {
    if (this.textColumns.has(header)) {
      if (textValue) {
        return textValue.trim();
      }
      if (rawValue === null || rawValue === undefined) {
        return "";
      }
      if (typeof rawValue === "string") {
        return rawValue.trim();
      }
      return rawValue.toString().trim();
    }
    return rawValue;
  }
}