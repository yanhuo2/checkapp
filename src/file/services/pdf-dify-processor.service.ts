import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DifyApiService } from '../../dify/dify-api.service';
import { SystemConfigService } from '../../system-config/system-config.service';
import { PendingPdfUpload, PendingPdfStatus } from '../entities/pending-pdf-upload.entity';
import { OrderService } from '../../order/order.service';
import { Order } from '../../order/entities/order.entity';
import axios from 'axios';
import * as crypto from 'crypto';

/**
 * PDF Dify处理服务
 * 负责将PDF文件通过Dify AI解析并通过前置机推送接口创建订单
 */
@Injectable()
export class PdfDifyProcessorService {
  private readonly logger = new Logger(PdfDifyProcessorService.name);

  constructor(
    private readonly difyApiService: DifyApiService,
    private readonly configService: ConfigService,
    private readonly systemConfigService: SystemConfigService,
    private readonly orderService: OrderService,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(PendingPdfUpload)
    private readonly pendingPdfRepository: Repository<PendingPdfUpload>,
  ) {}

  /**
   * 计算文件的MD5哈希值
   * @param buffer 文件buffer
   * @returns MD5哈希值
   */
  private calculateFileHash(buffer: Buffer): string {
    return crypto.createHash('md5').update(buffer).digest('hex');
  }

  /**
   * 检查PDF文件是否已经处理过（通过fileHash）
   * @param fileHash 文件哈希值
   * @returns 如果已处理返回处理记录，否则返回null
   */
  private async checkPdfProcessed(fileHash: string): Promise<PendingPdfUpload | null> {
    try {
      const record = await this.pendingPdfRepository.findOne({
        where: { fileHash: fileHash },
        order: { createdAt: 'DESC' }, // 获取最新的记录
      });
      return record;
    } catch (error) {
      this.logger.error(`检查PDF处理记录失败: ${error.message}`);
      return null;
    }
  }

  /**
   * 从身份证号提取出生日期
   * @param idNumber 身份证号
   * @returns 出生日期 YYYY-MM-DD 格式，如果无法解析则返回 null
   */
  private extractBirthDateFromIdNumber(idNumber: string): string {
    if (!idNumber) {
      return '';
    }

    // 18位身份证：第7-14位是出生日期 YYYYMMDD
    if (idNumber.length === 18) {
      const year = idNumber.substring(6, 10);
      const month = idNumber.substring(10, 12);
      const day = idNumber.substring(12, 14);
      return `${year}-${month}-${day}`;
    }

    // 15位身份证：第7-12位是出生日期 YYMMDD
    if (idNumber.length === 15) {
      const year = `19${idNumber.substring(6, 8)}`;
      const month = idNumber.substring(8, 10);
      const day = idNumber.substring(10, 12);
      return `${year}-${month}-${day}`;
    }

    return '';
  }

  /**
   * 检查PDF转订单功能是否启用
   */
  async isPdfToOrderEnabled(): Promise<boolean> {
    try {
      const configValue = await this.systemConfigService.getConfigValue(
        'system.pdf_user'
      );
      
      if (!configValue) {
        return false;
      }

      return configValue.pdf_to_order;
    } catch (error) {
      this.logger.error(`检查PDF转订单配置失败: ${error.message}`);
      return false;
    }
  }

  /**
   * 获取系统名称
   */
  async getSystemName(): Promise<string> {
    try {
      const configValue = await this.systemConfigService.getConfigValue(
        'system.name'
      );
      
      if (!configValue) {
        return "";
      }

      return configValue;

    } catch(error) {
      this.logger.error(`获取系统名称失败: ${error.message}`);
      return "";
    }
  }

  /**
   * 带重试机制的Dify工作流调用
   * @param inputs 工作流输入参数
   * @param apiKey API密钥
   * @param maxRetries 最大重试次数（默认3次）
   * @param retryDelay 重试延迟（毫秒，默认2000ms）
   * @returns Dify工作流结果
   */
  private async callDifyWithRetry(
    inputs: any,
    apiKey: string,
    maxRetries: number = 3,
    retryDelay: number = 2000
  ): Promise<any> {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        this.logger.log(`调用Dify工作流，尝试 ${attempt}/${maxRetries}`);
        
        const result = await this.difyApiService.runWorkflow(inputs, apiKey);
        
        this.logger.log(`Dify工作流调用成功（第 ${attempt} 次尝试）`);
        return result;
        
      } catch (error) {
        lastError = error;
        this.logger.warn(
          `Dify工作流调用失败（第 ${attempt}/${maxRetries} 次尝试）: ${error.message}`
        );
        
        // 如果不是最后一次尝试，等待后重试
        if (attempt < maxRetries) {
          const delay = retryDelay * attempt; // 递增延迟：2s, 4s, 6s
          this.logger.log(`等待 ${delay}ms 后重试...`);
          await this.sleep(delay);
        }
      }
    }
    
    // 所有重试都失败
    this.logger.error(`Dify工作流调用失败，已重试 ${maxRetries} 次`);
    throw new Error(`Dify调用失败（已重试${maxRetries}次）: ${lastError.message}`);
  }

  /**
   * 延迟函数
   * @param ms 延迟毫秒数
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 通过PDF创建订单
   * @param pdfBuffer PDF文件buffer
   * @param hospitalName 医院名称(可选)
   * @param filename 文件名(可选)
   * @returns 创建的订单信息
   */
  async createOrderFromPdf(
    pdfBuffer: Buffer,
    hospitalName?: string,
    filename?: string
  ): Promise<{
    success: boolean;
    orderId?: number;
    customerName?: string;
    orderCode?: string;
    message?: string;
    error?: string;
    isDuplicate?: boolean;
  }> {
    let pendingRecord: PendingPdfUpload | null = null;

    try {
      this.logger.log('开始通过PDF创建订单');

      // 1. 计算PDF文件的哈希值
      const fileHash = this.calculateFileHash(pdfBuffer);
      const fileSize = pdfBuffer.length;
      this.logger.log(`PDF文件Hash: ${fileHash}, 大小: ${fileSize} bytes`);

      // 2. 检查数据库中是否已存在该文件的处理记录
      const existingRecord = await this.checkPdfProcessed(fileHash);
      
      if (existingRecord) {
        this.logger.log(`PDF文件已处理过，Hash: ${fileHash}, 状态: ${existingRecord.status}`);
        
        // 如果之前处理成功，直接返回之前的结果
        if (existingRecord.status === PendingPdfStatus.SUCCESS) {
          this.logger.log(`返回已存在的订单信息: 订单号=${existingRecord.orderCode}, 客户=${existingRecord.customerName}`);
          
          // 查询订单ID
          const orderId = await this.getOrderIdByCode(existingRecord.orderCode);
          
          return {
            success: true,
            orderId: orderId,
            customerName: existingRecord.customerName,
            orderCode: existingRecord.orderCode,
            message: '该PDF文件已处理过，返回已有订单信息',
            isDuplicate: true,
          };
        }
        
        // 如果之前处理失败，可以选择重新处理
        if (existingRecord.status === PendingPdfStatus.FAILED) {
          this.logger.warn(`PDF文件之前处理失败，将重新处理。错误信息: ${existingRecord.errorMessage}`);
          pendingRecord = existingRecord;
          // 更新状态为pending，准备重新处理
          await this.pendingPdfRepository.update(existingRecord.id, {
            status: PendingPdfStatus.PENDING,
            errorMessage: null,
            uploadTime: new Date(),
            retryCount: existingRecord.retryCount + 1,
          });
        }
        
        // 如果正在处理中，返回提示信息
        if (existingRecord.status === PendingPdfStatus.PENDING) {
          this.logger.warn(`PDF文件正在处理中，请稍后查询结果`);
          return {
            success: false,
            message: '该PDF文件正在处理中，请稍后查询结果',
            isDuplicate: true,
          };
        }
      }

      // 3. 检查功能是否启用
      const isEnabled = await this.isPdfToOrderEnabled();
      if (!isEnabled) {
        if (pendingRecord) {
          await this.pendingPdfRepository.update(pendingRecord.id, {
            status: PendingPdfStatus.FAILED,
            errorMessage: 'PDF转订单功能未启用',
            processedTime: new Date(),
          });
        }
        return {
          success: false,
          error: 'PDF转订单功能未启用',
        };
      }

      // 4. 获取Dify API Key
      const apiKey = this.configService.get<string>(
        'DIFY_ANALYZE_PDF_DATA_AND_CONVERT_IT_INTO_PHYSICAL_EXAMINATION_DATA'
      );

      if (!apiKey) {
        this.logger.error('Dify API Key未配置');
        if (pendingRecord) {
          await this.pendingPdfRepository.update(pendingRecord.id, {
            status: PendingPdfStatus.FAILED,
            errorMessage: 'Dify API Key未配置',
            processedTime: new Date(),
          });
        }
        return {
          success: false,
          error: 'Dify API Key未配置',
        };
      }

      // 5. 上传PDF到Dify
      this.logger.log('上传PDF到Dify');
      const fileId = await this.difyApiService.uploadPdfFile(
        pdfBuffer,
        filename || 'health-exam.pdf',
        apiKey
      );

      // 6. 调用Dify工作流解析PDF（带重试机制）
      this.logger.log('调用Dify工作流解析PDF');
      const inputs = {
        pdfFile: {
          transfer_method: 'local_file',
          upload_file_id: fileId,
          type: 'document',
        },
      };

      if (hospitalName) {
        inputs['hospital_name'] = hospitalName;
      }

      // 使用带重试机制的方法调用Dify（最多重试3次）
      const difyResult = await this.callDifyWithRetry(inputs, apiKey, 3, 2000);
      // const difyResult = `{"customer":{"name":"吴欣怡","customer_number":"420984200206230022","gender":"女","phone":"18771670665","address":null},"order":{"order_code":"267790","order_time":"2026-03-03 00:00:00","check_group_name":"个人套餐","cost":0.00,"charge":0.00,"is_vip":0,"biz_type":"健康体检","sub_biz_type":null},"summaries":[{"diagnosis_name":"本次体检项目结果正常","consult_advise":"请保持良好的生活习惯，定期体检。","summary_advise":"请保持良好的生活习惯，定期体检。","is_critical":0,"recheck_suggestions":[]}] ,"exams":[{"exam_name":"尿常规加镜检","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"酸碱度","text_value":"7","diagnosis":null,"unit":"5.0-8.0","ref_range":"5.0-8.0","is_risk":0,"sort":1},{"item_name":"比重","text_value":"1.015","diagnosis":null,"unit":"1.005-1.030","ref_range":"1.005-1.030","is_risk":0,"sort":2},{"item_name":"尿蛋白质","text_value":"-","diagnosis":null,"unit":"g/L","ref_range":"-","is_risk":0,"sort":3},{"item_name":"尿葡萄糖","text_value":"-","diagnosis":null,"unit":"mg/dl","ref_range":"-","is_risk":0,"sort":4},{"item_name":"酮体","text_value":"-","diagnosis":null,"unit":"mmol/L","ref_range":"-","is_risk":0,"sort":5},{"item_name":"胆红素","text_value":"-","diagnosis":null,"unit":"-","ref_range":"-","is_risk":0,"sort":6},{"item_name":"尿胆素原","text_value":"Normal","diagnosis":null,"unit":"umol/L","ref_range":"-","is_risk":0,"sort":7},{"item_name":"亚硝酸盐","text_value":"-","diagnosis":null,"unit":"-","ref_range":"-","is_risk":0,"sort":8},{"item_name":"尿白细胞","text_value":"-","diagnosis":null,"unit":"cell/ul","ref_range":"-","is_risk":0,"sort":9},{"item_name":"尿潜血","text_value":"-","diagnosis":null,"unit":"cell/ul","ref_range":"-","is_risk":0,"sort":10},{"item_name":"抗坏血酸","text_value":"0","diagnosis":null,"unit":"mmol/L","ref_range":"0","is_risk":0,"sort":11},{"item_name":"尿微量白蛋白","text_value":"-","diagnosis":null,"unit":"mg/L","ref_range":"0-0.15","is_risk":0,"sort":12},{"item_name":"白细胞团","text_value":"0","diagnosis":null,"unit":"","ref_range":"","is_risk":0,"sort":13},{"item_name":"红细胞(尿)","text_value":"0","diagnosis":null,"unit":"/ul","ref_range":"0-17","is_risk":0,"sort":14},{"item_name":"细菌","text_value":"2","diagnosis":null,"unit":"ul","ref_range":"0-7","is_risk":0,"sort":15},{"item_name":"酵母","text_value":"0","diagnosis":null,"unit":"ul","ref_range":"0-1","is_risk":0,"sort":16},{"item_name":"病理管型","text_value":"0","diagnosis":null,"unit":"LPF","ref_range":"0","is_risk":0,"sort":17},{"item_name":"结晶","text_value":"1 个/ul","diagnosis":null,"unit":"0","ref_range":"0","is_risk":0,"sort":18},{"item_name":"粘液丝","text_value":"4 个/ul","diagnosis":null,"unit":"","ref_range":"","is_risk":0,"sort":19},{"item_name":"透明管型","text_value":"0","diagnosis":null,"unit":"LPF","ref_range":"0-1","is_risk":0,"sort":20},{"item_name":"鳞状上皮细胞","text_value":"10","diagnosis":null,"unit":"ul","ref_range":"0-28","is_risk":0,"sort":21},{"item_name":"非鳞状上皮细胞","text_value":"0","diagnosis":null,"unit":"","ref_range":"","is_risk":0,"sort":22},{"item_name":"尿白细胞*","text_value":"1 个/ul","diagnosis":null,"unit":"0-28","ref_range":"0-28","is_risk":0,"sort":23}]}],"exam_name":"血脂五项","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"脂蛋白(a)","text_value":"218","diagnosis":null,"unit":"mg/L","ref_range":"0-300","is_risk":0,"sort":1},{"item_name":"总胆固醇","text_value":"5.16","diagnosis":null,"unit":"mmol/L","ref_range":"0.01-5.2","is_risk":0,"sort":2},{"item_name":"甘油三脂","text_value":"0.79","diagnosis":null,"unit":"mmol/L","ref_range":"0.7-1.7","is_risk":0,"sort":3},{"item_name":"低密度脂蛋白胆固醇","text_value":"3.39","diagnosis":null,"unit":"mmol/L","ref_range":"0.01-4.13","is_risk":0,"sort":4},{"item_name":"高密度脂蛋白胆固醇","text_value":"1.06","diagnosis":null,"unit":"mmol/L","ref_range":">0.77","is_risk":0,"sort":5}]}],"exam_name":"空腹血糖","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"空腹血糖项目(GLU)","text_value":"4.54","diagnosis":null,"unit":"mmol/L","ref_range":"3.89-6.11","is_risk":0,"sort":1}]}],"exam_name":"肝功能 11 项","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"总蛋白","text_value":"77.2","diagnosis":null,"unit":"g/L","ref_range":"65-85","is_risk":0,"sort":1},{"item_name":"白蛋白","text_value":"48","diagnosis":null,"unit":"g/L","ref_range":"40-55","is_risk":0,"sort":2},{"item_name":"球蛋白","text_value":"29.2","diagnosis":null,"unit":"g/L","ref_range":"20-40","is_risk":0,"sort":3},{"item_name":"白蛋白/球蛋白(ALB/GLB)","text_value":"1.64","diagnosis":null,"unit":"1.2-2.4","ref_range":"1.2-2.4","is_risk":0,"sort":4},{"item_name":"γ-谷氨酰转肽酶(GGT)","text_value":"7","diagnosis":null,"unit":"U/L","ref_range":"7-45","is_risk":0,"sort":5},{"item_name":"总胆红素","text_value":"11.2","diagnosis":null,"unit":"umol/L","ref_range":"0-21","is_risk":0,"sort":6},{"item_name":"直接胆红素","text_value":"2.2","diagnosis":null,"unit":"umol/L","ref_range":"0-8","is_risk":0,"sort":7},{"item_name":"间接胆红素","text_value":"9","diagnosis":null,"unit":"umol/L","ref_range":"","is_risk":0,"sort":8},{"item_name":"丙氨酸转氨酶","text_value":"18","diagnosis":null,"unit":"U/L","ref_range":"7-40","is_risk":0,"sort":9},{"item_name":"天门冬氨酸转氨酶","text_value":"23","diagnosis":null,"unit":"U/L","ref_range":"13-35","is_risk":0,"sort":10},{"item_name":"谷草/谷丙","text_value":"1.28","diagnosis":null,"unit":"0-2.5","ref_range":"0-2.5","is_risk":0,"sort":11}]}],"exam_name":"肾功能 5 项","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"肌酐","text_value":"57","diagnosis":null,"unit":"umol/L","ref_range":"41-73","is_risk":0,"sort":1},{"item_name":"尿酸","text_value":"309","diagnosis":null,"unit":"umol/L","ref_range":"150-360","is_risk":0,"sort":2},{"item_name":"尿素氮","text_value":"4.03","diagnosis":null,"unit":"mmol/L","ref_range":"2.6-7.5","is_risk":0,"sort":3},{"item_name":"尿素氮肌酐比","text_value":"0.07","diagnosis":null,"unit":"0.02-0.18","ref_range":"0.02-0.18","is_risk":0,"sort":4},{"item_name":"二氧化碳","text_value":"26","diagnosis":null,"unit":"mmol/L","ref_range":"21-30","is_risk":0,"sort":5},{"item_name":"肾小球滤过率（ MDRD 公式）","text_value":"125.88","diagnosis":null,"unit":"用于慢性肾脏病分期","ref_range":"","is_risk":0,"sort":6}]}],"exam_name":"血常规","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"红细胞计数","text_value":"4.82","diagnosis":null,"unit":"*10^12/L","ref_range":"3.8-5.1","is_risk":0,"sort":1},{"item_name":"白细胞计数","text_value":"4.52","diagnosis":null,"unit":"*10^9/L","ref_range":"3.5-9.5","is_risk":0,"sort":2},{"item_name":"血小板计数","text_value":"213","diagnosis":null,"unit":"*10^9/L","ref_range":"85-303","is_risk":0,"sort":3},{"item_name":"血红蛋白","text_value":"139","diagnosis":null,"unit":"g/L","ref_range":"115-150","is_risk":0,"sort":4},{"item_name":"红细胞压积(%)","text_value":"41","diagnosis":null,"unit":"%","ref_range":"33.5-45","is_risk":0,"sort":5},{"item_name":"淋巴细胞绝对值","text_value":"1.45","diagnosis":null,"unit":"10^9/L","ref_range":"1.1-3.2","is_risk":0,"sort":6},{"item_name":"中性粒细胞绝对值(GR#)","text_value":"2.64","diagnosis":null,"unit":"10^9/L","ref_range":"1.8-6.3","is_risk":0,"sort":7},{"item_name":"血小板压积","text_value":"0.21","diagnosis":null,"unit":"%","ref_range":"0.1-0.5","is_risk":0,"sort":8},{"item_name":"单核细胞百分比","text_value":"8.3","diagnosis":null,"unit":"%","ref_range":"3-10","is_risk":0,"sort":9},{"item_name":"嗜酸细胞百分比","text_value":"1.2","diagnosis":null,"unit":"%","ref_range":"0.5-5","is_risk":0,"sort":10},{"item_name":"嗜碱细胞百分比","text_value":"0.2","diagnosis":null,"unit":"%","ref_range":"0-1","is_risk":0,"sort":11},{"item_name":"单核细胞绝对值(MO#)","text_value":"0.37","diagnosis":null,"unit":"10^9/L","ref_range":"0.12-1.00","is_risk":0,"sort":12},{"item_name":"平均红细胞血红蛋白量","text_value":"28.7","diagnosis":null,"unit":"pg","ref_range":"27-34","is_risk":0,"sort":13},{"item_name":"平均红细胞体积","text_value":"85","diagnosis":null,"unit":"fL","ref_range":"80-100","is_risk":0,"sort":14},{"item_name":"嗜酸细胞绝对值","text_value":"0.05","diagnosis":null,"unit":"*10^9/L","ref_range":"0.02-0.52","is_risk":0,"sort":15},{"item_name":"嗜碱细胞绝对值","text_value":"0.01","diagnosis":null,"unit":"*10^9/L","ref_range":"0-0.2","is_risk":0,"sort":16},{"item_name":"红细胞分布宽度（ CV ）","text_value":"12.5","diagnosis":null,"unit":"%","ref_range":"11-16","is_risk":0,"sort":17},{"item_name":"血小板平均体积","text_value":"9.7","diagnosis":null,"unit":"g/L","ref_range":"5-11","is_risk":0,"sort":18},{"item_name":"中性粒细胞百分率","text_value":"58.3","diagnosis":null,"unit":"%","ref_range":"50-70","is_risk":0,"sort":19},{"item_name":"淋巴细胞百分率","text_value":"32","diagnosis":null,"unit":"%","ref_range":"20-40","is_risk":0,"sort":20},{"item_name":"平均红细胞血红蛋白浓度","text_value":"338","diagnosis":null,"unit":"g/L","ref_range":"320-360","is_risk":0,"sort":21},{"item_name":"血小板分布宽度","text_value":"15.9","diagnosis":null,"unit":"%","ref_range":"9-17","is_risk":0,"sort":22},{"item_name":"红细胞分布宽度（ SD ）","text_value":"39.3","diagnosis":null,"unit":"%","ref_range":"35-56","is_risk":0,"sort":23}]}],"exam_name":"胸部正位片（无片） DR","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"DR 胸部（正位）","text_value":"双肺未见明显实质性病变，心影及膈肌尚可，双侧肋膈角锐利。","diagnosis":"双肺未见明显异常。","unit":"","ref_range":"","is_risk":0,"sort":1}]}],"exam_name":"心电图","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"心电图 -","text_value":"1. 窦性心律 2. 正常心电图","diagnosis":"窦性心律,正常心电图","unit":"","ref_range":"","is_risk":0,"sort":1}]}],"exam_name":"幽门螺杆菌检测","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"幽门螺杆菌检测","text_value":"阴性","diagnosis":"阴性","unit":"","ref_range":"","is_risk":0,"sort":1}]}],"exam_name":"甲状腺彩超","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"彩超（甲状腺）","text_value":"甲状腺体积未见明显增大，实质回声分布均匀，内未见明显局限性肿块回声。 CDFI ：甲状腺内未见异常血流信号。","diagnosis":"甲状腺未见明显异常","unit":"","ref_range":"","is_risk":0,"sort":1}]}],"exam_name":"肝胆脾胰腺双肾输尿管彩超","report_datetime":"2026-03-03 00:00:00","review_datetime":"2026-03-03 00:00:00","report_url":null,"details":[{"item_name":"彩超（肝、胆、脾、胰腺、双肾、输尿管）","text_value":"肝脏切面形态正常，实质回声分布不均匀，肝内未见局限性肿块回声。 胆囊切面大小为 6.8x2.3cm ，壁光滑，厚 0.2cm ，囊内未见异常回声，胆总管上段内径 0.6cm 。 脾脏厚 2.7cm ，长 10.3cm 。 胰腺：切面形态正常，胰腺实质光点分布不均匀，胰腺内未见局限性肿块回声，主胰管未见扩张。 双肾切面大小与形态正常，集合系统光点群未见分离，双肾内未见异常回声。 双侧输尿管未见扩张。 CDFI ：上述部位彩色血流信号未见明显异常。","diagnosis":"肝脏、胰腺未见占位性病变；胆、脾、双肾未见异常","unit":"","ref_range":"","is_risk":0,"sort":1}]}]},"review":{"report_type":"总检报告","report_url":null},"metadata":{"source_file":null,"parse_time":"2025-04-05 10:30:00","hospital_code":null,"parser_version":"1.0.0"}}
// `

      // 7. 解析Dify返回结果
      let parsedData;
      if (typeof difyResult === 'string') {
        parsedData = JSON.parse(difyResult);
      } else if (difyResult.result) {
        parsedData = JSON.parse(difyResult.result);
      } else {
        parsedData = difyResult;
      }

      this.logger.log('Dify解析结果:', JSON.stringify(parsedData).substring(0, 200));

      // 8. 转换为前置机推送接口格式并调用
      const result = await this.pushToSyncApi(parsedData);

      // 9. 创建或更新处理记录
      if (result.success) {
        if (pendingRecord) {
          // 更新现有记录
          await this.pendingPdfRepository.update(pendingRecord.id, {
            status: PendingPdfStatus.SUCCESS,
            orderCode: result.orderCode,
            customerName: result.customerName,
            processedTime: new Date(),
          });
        } else {
          // 创建新的成功记录
          await this.pendingPdfRepository.save({
            filename: filename || 'unknown.pdf',
            filePath: '', // 不需要保存文件路径
            fileHash: fileHash,
            customerName: result.customerName,
            orderCode: result.orderCode,
            uploadTime: new Date(),
            status: PendingPdfStatus.SUCCESS,
            processedTime: new Date(),
            retryCount: 0,
          });
        }
      } else {
        if (pendingRecord) {
          await this.pendingPdfRepository.update(pendingRecord.id, {
            status: PendingPdfStatus.FAILED,
            errorMessage: result.error || result.message,
            processedTime: new Date(),
          });
        } else {
          // 创建新的失败记录
          await this.pendingPdfRepository.save({
            filename: filename || 'unknown.pdf',
            filePath: '',
            fileHash: fileHash,
            customerName: '',
            orderCode: '',
            uploadTime: new Date(),
            status: PendingPdfStatus.FAILED,
            errorMessage: result.error || result.message,
            processedTime: new Date(),
            retryCount: 0,
          });
        }
      }

      return result;
    } catch (error) {
      this.logger.error(`通过PDF创建订单失败: ${error.message}`, error.stack);
      
      // 更新记录为失败状态
      if (pendingRecord) {
        await this.pendingPdfRepository.update(pendingRecord.id, {
          status: PendingPdfStatus.FAILED,
          errorMessage: error.message,
          processedTime: new Date(),
        });
      }
      
      return {
        success: false,
        error: error.message || '创建订单失败',
      };
    }
  }

  /**
   * 将Dify解析的数据转换为前置机推送接口格式并调用
   */
  private async pushToSyncApi(data: any): Promise<{
    success: boolean;
    orderId?: number;
    customerName?: string;
    orderCode?: string;
    message?: string;
    error?: string;
  }> {
    try {
      
      const customerData = data.customer;
      const orderData = data.order;

      if (!customerData || !orderData) {
        throw new Error('解析数据不完整');
      }

      const hospitalSystemApi = await this.configService.get('HOSPITAL_SYSTEM_API_ID');

      // 转换为前置机推送接口格式
      const syncPayload = {
        api_id: hospitalSystemApi,
        forceUpdate: true,
        skip_review: true,
        orderDetail: {
          id: orderData.order_code || `PDF_${Date.now()}`,
          code: orderData.order_code || '',
          completedDateTime: orderData.order_time || new Date().toISOString(),
          createDateTime: orderData.order_time || new Date().toISOString(),
          orderType: orderData.check_group_name ? "个检" : '团检',
          orderTime: orderData.order_time || '',
          
          customerName: customerData.name || '',
          customerGender: customerData.gender || '',
          customerDob: this.extractBirthDateFromIdNumber(customerData.customer_number),
          contactPhone: customerData.phone || '',
          contactAddress: customerData.address || '',
          customerIdentity: {
            idNumber: customerData.customer_number || '',
          },

          checkGroupId: '',
          checkGroupName: orderData.check_group_name || '',
          pkgId: '',
          pkgName: '',
          cost: orderData.cost || 0,
          charge: orderData.charge || 0,
          isVIP: orderData.is_vip || 0,
          bizType: orderData.biz_type || '',
          subBizType: orderData.sub_biz_type || '',

          exams: this.convertExams(data.exams || []),
          reports: this.convertReports(data.review),
          summaries: this.convertSummaries(data.summaries || []),
        },
      };

      this.logger.log('准备调用前置机推送接口');
      this.logger.log('推送数据:', JSON.stringify(syncPayload));

      // 获取前置机推送接口地址
      const baseUrl = this.configService.get<string>('DATA_SYNC_BASE_URL');
      if (!baseUrl) {
        throw new Error('DATA_SYNC_BASE_URL 未配置');
      }

      // 获取数据库名称（从配置或默认值）
      const dbName = this.configService.get<string>('DATA_SYNC_DB_NAME');
      if (!dbName) {
        throw new Error('DATA_SYNC_DB_NAME 未配置');
      }

      const url = `${baseUrl}/api/sync-notification/receive?db=${dbName}`;

      // 调用前置机推送接口
      const response = await axios.post(url, syncPayload, {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
        },
        timeout: 30000,
      });

      this.logger.log('前置机推送接口响应:', JSON.stringify(response.data));

      if (response.data.code === 200) {
        const returnedOrderCode = response.data.data?.order_code;
        
        if (!returnedOrderCode) {
          throw new Error('前置机推送接口未返回订单号');
        }

        // 通过订单号查询订单ID
        const orderId = await this.getOrderIdByCode(returnedOrderCode);

        return {
          success: true,
          orderId: orderId,
          customerName: customerData.name,
          orderCode: returnedOrderCode,
          message: '通过前置机推送接口创建订单成功',
        };
      } else {
        throw new Error(response.data.msg || '前置机推送接口返回失败');
      }
    } catch (error) {
      this.logger.error(`调用前置机推送接口失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 转换检查项目数据
   */
  private convertExams(exams: any[]): any[] {
    return exams.map((exam) => ({
      id: `EXAM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: exam.exam_name || '',
      reportDateTime: exam.report_datetime || '',
      reviewDateTime: exam.review_datetime || '',
      detail_results: (exam.details || []).map((detail, index) => ({
        id: `DETAIL_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        itemName: detail.item_name || '',
        textValue: detail.text_value || '',
        diagnosis: detail.diagnosis || '',
        unit: detail.unit || '',
        refRange: detail.ref_range || '',
        hint: '',
        resultFlag: '',
        isRisk: detail.is_risk || 0,
        sort: detail.sort || index + 1,
      })),
    }));
  }

  /**
   * 转换报告数据
   */
  private convertReports(review: any): any[] {
    if (!review) {
      return [];
    }

    return [
      {
        id: `REPORT_${Date.now()}`,
        name: review.report_type || '体检报告',
        status: '已完成',
        version: '1.0',
        generateDateTime: new Date().toISOString(),
      },
    ];
  }

  /**
   * 转换总检摘要数据
   */
  private convertSummaries(summaries: any[]): any[] {
    return summaries.map((summary, index) => ({
      id: `SUMMARY_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      diagnosisName: summary.diagnosis_name || '',
      summaryAdvise: summary.summary_advise || '',
      consultAdvise: summary.consult_advise || '',
      isCritical: summary.is_critical || 0,
      sort: index + 1,
      rechecks: (summary.recheck_suggestions || []).map((item: any) => ({
        monthes: item.months,
        unionName: item.union_name,
      })),
    }));
  }

  /**
   * 通过订单号查询订单ID
   * @param orderCode 订单号
   * @returns 订单ID，如果未找到则返回 null
   */
  private async getOrderIdByCode(orderCode: string): Promise<number | null> {
    try {
      this.logger.log(`查询订单号: ${orderCode}`);
      
      const order = await this.orderRepository.findOne({
        where: { orderCode: orderCode },
        select: ['ID'],
      });

      if (!order) {
        this.logger.warn(`未找到订单号为 ${orderCode} 的订单`);
        return null;
      }

      this.logger.log(`找到订单ID: ${order.ID}`);
      return order.ID;
    } catch (error) {
      this.logger.error(`查询订单ID失败: ${error.message}`, error.stack);
      return null;
    }
  }
}
