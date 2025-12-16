import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { Exam } from './entities/exam.entity';
import { ExamDetails } from './entities/exam-details.entity';
import { OrderExam } from './entities/order-exam.entity';
import { OrderService } from '../order/order.service';
import { PhysicalExamService } from '../physical-exam/physical-exam.service';
import { DifyApiService } from '../dify/dify-api.service';
import { HealthRecordService } from '../health-record/health-record.service';

@Injectable()
export class ExamService {
  constructor(
    @InjectRepository(Exam)
    private examsRepository: Repository<Exam>,
    
    @InjectRepository(ExamDetails)
    private examDetailsRepository: Repository<ExamDetails>,
    
    @InjectRepository(OrderExam)
    private orderExamRepository: Repository<OrderExam>,
    
    private orderService: OrderService,
    private physicalExamService: PhysicalExamService,
    private configService: ConfigService,
    private difyApiService: DifyApiService,
    @Inject(forwardRef(() => HealthRecordService))
    private healthRecordService: HealthRecordService,
  ) {}

  async create(exam: Partial<Exam>): Promise<Exam> {
    return this.examsRepository.save(exam);
  }

  async update(examId: number, exam: Partial<Exam>): Promise<Exam> {
    await this.examsRepository.update(examId, exam);
    return this.findOne(examId);
  }

  async findOne(examId: number): Promise<Exam> {
    return this.examsRepository.findOne({
      where: { ID: examId },
    });
  }
  
  // 根据订单ID查询检查项目
  async findByOrderId(orderId: string): Promise<any[]> {
    // 查询订单关联的检查项目
    const orderExams = await this.orderExamRepository.find({
      where: { orderId: parseInt(orderId) },
    });
    
    if (!orderExams || orderExams.length === 0) {
      return [];
    }
    
    // 获取检查项目ID列表
    const examIds = orderExams.map((oe) => oe.examId);
    
    // 查询检查项目详情
    return this.examsRepository.find({
      where: { ID: In(examIds) },
    });
  }
  
  // 根据订单ID查询检查项目详情
  async findDetailsByOrderId(orderId: string): Promise<any[]> {
    // 首先查询Order_Exam表获取与该订单关联的所有检查项目ID
    const orderExams = await this.orderExamRepository.find({
      where: { orderId: parseInt(orderId) },
    });
    
    if (!orderExams || orderExams.length === 0) {
      return [];
    }
    
    // 获取检查项目ID列表
    const examIds = orderExams.map((oe) => oe.examId);
    
    // 查询检查项目详情
    return this.examDetailsRepository.find({
      where: { Exam_Main_ID: In(examIds) },
      order: { ID: 'ASC' },
    });
  }
  
  // 根据检查项目ID查询详情
  async findDetailsByExamId(examId: string): Promise<any[]> {
    return this.examDetailsRepository.find({
      where: { Exam_Main_ID: parseInt(examId) },
      order: { ID: 'ASC' },
    });
  }
  
  // 根据订单ID查询Order_Exam表中的数据
  async findOrderExamsByOrderId(orderId: string): Promise<any[]> {
    return this.orderExamRepository.find({
      where: { orderId: parseInt(orderId) },
      order: { ID: 'ASC' },
    });
  }

  /**
   * 获取客户完整的体检对比数据
   * 整合订单、体检记录、检查项目和详情数据
   */
  async getCustomerExamComparisonData(customerId: number): Promise<any> {
    try {
      // 1. 获取客户订单信息
      const orders = await this.orderService.findByCustomerId(customerId.toString());
      
      if (!orders || orders.length === 0) {
        return {
          customerId,
          customerInfo: null,
          orders: [],
          physicalExamRecords: []
        };
      }

      // 2. 获取客户体检记录（身体测量数据：身高、体重、血压等）
      const physicalExamRecords = await this.physicalExamService.findByCustomerId(customerId.toString());

      // 2.1 获取客户病史、用药、生活方式信息（这些是客户级别的，不是订单级别的）
      const [medicalHistory, medication, lifestyle] = await Promise.all([
        this.healthRecordService.getMedicalHistory(customerId),
        this.healthRecordService.getMedication(customerId),
        this.healthRecordService.getLifestyle(customerId)
      ]);

      // 3. 为每个订单添加检查项目和详情数据
      const ordersWithExamData = [];
      for (const order of orders) {
        const orderId = order.ID;
        
        // 并行获取检查项目、详情、体检记录、诊断摘要、AI诊断
        const [examItems, examDetails, physicalRecord, summaries, summariesAiDify] = await Promise.all([
          this.findByOrderId(orderId.toString()),
          this.findDetailsByOrderId(orderId.toString()),
          this.physicalExamService.findByOrderId(orderId.toString()),
          this.healthRecordService.getSummaries(customerId, orderId),
          this.healthRecordService.getSummariesAiDify(customerId, orderId)
        ]);

        // 将examDetails按Exam_Main_ID分组，归属到对应的examItem下
        const examDetailsMap = new Map();
        examDetails.forEach(detail => {
          const examId = detail.Exam_Main_ID;
          if (!examDetailsMap.has(examId)) {
            examDetailsMap.set(examId, []);
          }
          examDetailsMap.get(examId).push(detail);
        });

        // 为每个检查项目添加其对应的详情数据
        const examItemsWithDetails = examItems.map(examItem => ({
          ...examItem,
          details: examDetailsMap.get(examItem.ID) || [] // 该检查项目的详情数据
        }));

        // 将检查数据融合到订单中
        ordersWithExamData.push({
          ...order, // 订单基本信息
          examItems: examItemsWithDetails, // 检查项目（已包含详情）
          physicalRecord: physicalRecord.length > 0 ? physicalRecord[0] : null, // 该订单对应的体检记录
          summaries: summaries || [], // 该订单的诊断摘要
          summariesAiDify: summariesAiDify || [] // 该订单的AI诊断
        });
      }

      // 4. 提取客户基本信息（从第一个订单中获取）
      const customerInfo = orders.length > 0 ? {
        name: orders[0].customer_name,
        gender: orders[0].customer_gender,
        birthday: orders[0].customer_birthday,
        customerNumber: orders[0].customer_number,
        phone: orders[0].customer_phone
      } : null;

      return {
        customerId,
        customerInfo,
        medicalHistory,      // 病史信息
        medication,          // 用药信息
        lifestyle,           // 生活方式信息
        orders: ordersWithExamData, // 融合后的订单数据
        physicalExamRecords // 所有体检记录（身体测量数据）
      };
    } catch (error) {
      throw new Error(`获取客户体检对比数据失败: ${error.message}`);
    }
  }

  /**
   * 体检数据AI分析
   * @param customerId 客户ID
   * @returns AI分析结果
   */
  async analyzeCustomerExamData(customerId: string) {
    const startTime = new Date();
    
    try {
      // 1. 获取客户体检对比数据
      const customerIdNum = parseInt(customerId);
      if (isNaN(customerIdNum)) {
        throw new Error('客户ID格式错误');
      }

      const examData = await this.getCustomerExamComparisonData(customerIdNum);

      
      
      // 2. 上传数据到Dify
      const apiKey = this.getAiAnalysisApiKey();
      const fileId = await this.difyApiService.uploadFile(
        examData,
        `exam-analysis-${customerId}-${Date.now()}.json`,
        apiKey
      );

      
      // 3. 构建工作流输入参数
      const inputs = {
        customerFileJson: {
          transfer_method: "local_file",
          upload_file_id: fileId,
          type: "custom",
        },
        customerId: customerId,
        analysisType: "comprehensive_exam_analysis"
      };
      
      // 4. 调用AI分析工作流
      const workflowResult = await this.difyApiService.runWorkflow(inputs, apiKey);
      
      // 5. 处理返回结果
      const analysisResult = workflowResult?.text || '分析结果为空';
      const processTime = new Date().toISOString();
      
      return {
        success: true,
        message: '体检数据AI分析完成',
        data: {
          customerId,
          analysisResult,
          processTime
        }
      };
      
    } catch (error) {
      return {
        success: false,
        message: '体检数据AI分析失败',
        error: error.message
      };
    }
  }

  /**
   * 获取AI分析工作流API Key
   * @returns API Key
   */
  private getAiAnalysisApiKey(): string {
    // 使用新的AI分析工作流API Key
    return this.configService.get('DIFY_AI_EXAM_ANALYSIS_API_KEY', 'app-VTMA1dDYxsavGRvV3RXTOi5M');
  }
}
