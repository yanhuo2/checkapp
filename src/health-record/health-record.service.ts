import { Injectable, Logger, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Connection } from "typeorm";
import { Customer } from "../customer/entities/customer.entity";
import { CustomerMedicalHistory } from "../medical-history/entities/medical-history.entity";
import { CustomerMedication } from "../medication/entities/medication.entity";
import { CustomerLifestyleDetail } from "../lifestyle/entities/lifestyle.entity";
import { PhysicalExamRecordEntity } from "../data-sync/entities/physical-exam-record.entity";
import { Exam } from "../exam/entities/exam.entity";
import { ExamDetails } from "../exam/entities/exam-details.entity";
import { SurveyResponse } from "../survey-response/entities/survey-response.entity";
import { Dictionary } from "../dictionary/entities/dictionary.entity";

@Injectable()
export class HealthRecordService {
  private readonly logger = new Logger(HealthRecordService.name);

  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(CustomerMedicalHistory)
    private readonly medicalHistoryRepository: Repository<CustomerMedicalHistory>,
    @InjectRepository(CustomerMedication)
    private readonly medicationRepository: Repository<CustomerMedication>,
    @InjectRepository(CustomerLifestyleDetail)
    private readonly lifestyleRepository: Repository<CustomerLifestyleDetail>,
    @InjectRepository(PhysicalExamRecordEntity)
    private readonly physicalExamRepository: Repository<PhysicalExamRecordEntity>,
    @InjectRepository(Exam)
    private readonly examRepository: Repository<Exam>,
    @InjectRepository(ExamDetails)
    private readonly examDetailsRepository: Repository<ExamDetails>,
    @InjectRepository(SurveyResponse)
    private readonly surveyRepository: Repository<SurveyResponse>,
    @InjectRepository(Dictionary)
    private readonly dictionaryRepository: Repository<Dictionary>,
    private readonly connection: Connection
  ) {}

  async findCustomerByNumberAndName(
    customerNumber: string,
    name: string
  ): Promise<Customer> {
    const customer = await this.customerRepository
      .createQueryBuilder("c")
      .where("c.Customer_Number = :customerNumber", { customerNumber })
      .andWhere("c.name = :name", { name })
      .getOne();

    if (!customer) {
      throw new NotFoundException(
        `未找到身份证号为 ${customerNumber} 且姓名为 ${name} 的客户`
      );
    }

    return customer;
  }

  async findCustomerById(customerId: number): Promise<Customer> {
    const customer = await this.customerRepository
      .createQueryBuilder("c")
      .where("c.ID = :customerId", { customerId })
      .getOne();

    if (!customer) {
      throw new NotFoundException(`未找到ID为 ${customerId} 的客户`);
    }

    return customer;
  }

  async getBasicInfo(customerId: number): Promise<any> {
    try {
      const basicInfo = await this.customerRepository
        .createQueryBuilder("c")
        .leftJoinAndSelect("Customer_Phone", "cp", "cp.Customer_ID = c.ID")
        .select([
          "c.ID as ID",
          "c.Customer_Number as customerNumber",
          "c.name as name",
          "c.gender as gender",
          "c.birthday as birthday",
          "c.status as status",
          "c.email as email",
          "c.address as address",
          "c.occupation as occupation",
          "c.marital_status as maritalStatus",
          "c.insurance_type as insuranceType",
          "c.blood_type as bloodType",
          "c.emergency_contact as emergencyContact",
          "c.emergency_phone as emergencyPhone",
          "cp.Phone as phone",
        ])
        .where("c.ID = :id", { id: customerId })
        .getRawOne();

      return basicInfo;
    } catch (error) {
      this.logger.error(`获取客户基本信息失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getMedicalHistory(customerId: number): Promise<any[]> {
    try {
      const medicalHistory = await this.medicalHistoryRepository
        .createQueryBuilder("mh")
        .leftJoinAndSelect("mh.dictionary", "dict")
        .select([
          "mh.historyId as historyId",
          "mh.customerId as customerId",
          "mh.dictId as dictId",
          "mh.content as content",
          "mh.operator as operator",
          "mh.createTime as createTime",
          "dict.name as typeName",
          "dict.code as typeCode",
          "dict.description as typeDescription",
        ])
        .where("mh.customerId = :customerId", { customerId })
        .getRawMany();

      return medicalHistory;
    } catch (error) {
      this.logger.error(`获取客户病史信息失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getMedication(customerId: number): Promise<any[]> {
    try {
      const medication = await this.medicationRepository
        .createQueryBuilder("med")
        .leftJoinAndSelect("med.dictionary", "dict")
        .select([
          "med.medicationId as medicationId",
          "med.customerId as customerId",
          "med.dictId as dictId",
          "med.content as content",
          "med.operator as operator",
          "med.createTime as createTime",
          "dict.name as typeName",
          "dict.code as typeCode",
          "dict.description as typeDescription",
        ])
        .where("med.customerId = :customerId", { customerId })
        .getRawMany();

      return medication;
    } catch (error) {
      this.logger.error(`获取客户用药信息失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getLifestyle(customerId: number): Promise<any[]> {
    try {
      const lifestyle = await this.lifestyleRepository
        .createQueryBuilder("ls")
        .leftJoinAndSelect("ls.dictionary", "dict")
        .select([
          "ls.detailId as detailId",
          "ls.customerId as customerId",
          "ls.dictId as dictId",
          "ls.content as content",
          "ls.operator as operator",
          "ls.createTime as createTime",
          "dict.name as typeName",
          "dict.code as typeCode",
          "dict.description as typeDescription",
        ])
        .where("ls.customerId = :customerId", { customerId })
        .getRawMany();

      return lifestyle;
    } catch (error) {
      this.logger.error(
        `获取客户生活方式信息失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  async getPhysicalExam(customerId: number): Promise<any[]> {
    try {
      const physicalExam = await this.physicalExamRepository
        .createQueryBuilder("pe")
        .select([
          "pe.ID as id",
          "pe.exam_date as examDate",
          "pe.height as height",
          "pe.weight as weight",
          "pe.bmi as bmi",
          "pe.bust as bust",
          "pe.waist as waist",
          "pe.hip as hip",
          "pe.systolic_pressure as systolicPressure",
          "pe.diastolic_pressure as diastolicPressure",
          "pe.create_time as createTime",
        ])
        .where("pe.userId = :customerId", { customerId })
        .orderBy("pe.exam_date", "DESC")
        .getRawMany();

      return physicalExam;
    } catch (error) {
      this.logger.error(`获取客户体检记录失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getExam(customerId: number, orderId?: number): Promise<any[]> {
    try {
      let orderIds: number[];

      if (orderId) {
        // 如果传入了订单ID，直接使用
        orderIds = [orderId];
        this.logger.debug(`使用指定订单ID: ${orderId}`);
      } else {
        // 查询客户的所有订单
        const orders = await this.connection.query(
          `SELECT ID FROM Orders WHERE Customer_ID = ?`,
          [customerId]
        );

        this.logger.debug(
          `客户ID ${customerId} 的订单数量: ${orders?.length || 0}`
        );

        if (!orders || orders.length === 0) {
          return [];
        }

        orderIds = orders.map((order) => order.ID);
        this.logger.debug(`订单IDs: ${orderIds.join(", ")}`);
      }

      // 查询订单关联的检查项目
      const orderExams = await this.connection.query(
        `SELECT oe.ExamID, e.Exam_Name, e.Report_Datetime, e.ReportURL, o.ID as OrderID, o.Order_Code, o.Order_Time
         FROM Order_Exam oe 
         JOIN Exam e ON oe.ExamID = e.ID
         JOIN Orders o ON oe.OrderID = o.ID
         WHERE oe.OrderID IN (?)`,
        [orderIds]
      );

      this.logger.debug(`检查项目数量: ${orderExams?.length || 0}`);

      if (!orderExams || orderExams.length === 0) {
        return [];
      }

      const examIds = orderExams.map((oe) => oe.ExamID);
      this.logger.debug(`检查项目IDs: ${examIds.join(", ")}`);

      // 查询检查项目的详细信息 - 这里直接用原生SQL查询替代TypeORM查询
      const examDetailsQuery = `
        SELECT * FROM Exam_Details 
        WHERE Exam_Main_ID IN (${examIds.join(",")})
      `;

      const examDetails = await this.connection.query(examDetailsQuery);

      this.logger.debug(`查询到的检查详情数量: ${examDetails?.length || 0}`);

      if (examDetails?.length === 0) {
        this.logger.warn(`未找到检查项目 ${examIds.join(",")} 的详细信息`);
      }

      // 组织数据结构
      const examResults = orderExams.map((oe) => {
        const details = examDetails.filter(
          (ed) => ed.Exam_Main_ID == oe.ExamID
        );
        this.logger.debug(
          `检查项目 ${oe.ExamID} (${oe.Exam_Name}) 的详情数量: ${details?.length || 0}`
        );

        return {
          examId: oe.ExamID,
          examName: oe.Exam_Name,
          reportDateTime: oe.Report_Datetime,
          reportUrl: oe.ReportURL,
          orderId: oe.OrderID,
          orderCode: oe.Order_Code,
          orderTime: oe.Order_Time,
          details: details.map((d) => ({
            id: d.ID,
            itemName: d.Item_Name,
            textValue: d.Text_Value,
            diagnosis: d.Diagnosis,
            unit: d.Unit,
            refRange: d.Ref_Range,
            hint: d.Hint,
            resultFlag: d.Result_Flag,
            isRisk: d.Is_Risk,
            sort: d.Sort,
          })),
        };
      });

      return examResults;
    } catch (error) {
      this.logger.error(`获取客户检查项目失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getSummaries(customerId: number, orderId?: number): Promise<any[]> {
    try {
      let orderIds: number[];

      if (orderId) {
        // 如果传入了订单ID，直接使用
        orderIds = [orderId];
        this.logger.debug(`使用指定订单ID: ${orderId}`);
      } else {
        // 查询客户的所有订单
        const orders = await this.connection.query(
          `SELECT ID FROM Orders WHERE Customer_ID = ?`,
          [customerId]
        );

        this.logger.debug(
          `客户ID ${customerId} 的订单数量: ${orders?.length || 0}`
        );

        if (!orders || orders.length === 0) {
          return [];
        }

        orderIds = orders.map((order) => order.ID);
        this.logger.debug(`订单IDs: ${orderIds.join(", ")}`);
      }

      // 查询订单关联的阳性小结
      const orderSummarys = await this.connection.query(
        `SELECT b.ID, b.diagnosisName, b.sort FROM Order_Summary a LEFT JOIN Summary b ON a.SummaryID = b.ID 
         WHERE a.OrderID IN (?)
         ORDER BY b.sort ASC, b.ID ASC`,
        [orderIds]
      );

      this.logger.debug(`阳性小结数量: ${orderSummarys?.length || 0}`);

      if (!orderSummarys || orderSummarys.length === 0) {
        return [];
      }

      const summaryIds = orderSummarys.map((os) => os.ID);

      //获取复查数据
      const summaryRecheckList = await this.connection.query(
        `SELECT sr.ID,sr.summary_id,sr.months,sr.union_name FROM Summary_Recheck sr WHERE  sr.summary_id IN (?)`,
        [summaryIds]
      );

      // 组织数据结构
      const examResults = orderSummarys.map((oe) => {
        return {
          id: oe.ID,
          diagnosisName: oe.diagnosisName,
          sort: oe.sort || 0,
          rechecks: summaryRecheckList.filter((sr) => sr.summary_id == oe.ID),
        };
      });

      return examResults;
    } catch (error) {
      this.logger.error(`获取客户阳性小结失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async getSummariesAiDify(
    customerId: number,
    orderId?: number
  ): Promise<any[]> {
    try {
      let orderIds: number[];

      if (orderId) {
        // 如果传入了订单ID，直接使用
        orderIds = [orderId];
        this.logger.debug(`使用指定订单ID: ${orderId}`);
      } else {
        // 查询客户的所有订单
        const orders = await this.connection.query(
          `SELECT ID FROM Orders WHERE Customer_ID = ?`,
          [customerId]
        );

        this.logger.debug(
          `客户ID ${customerId} 的订单数量: ${orders?.length || 0}`
        );

        if (!orders || orders.length === 0) {
          return [];
        }

        orderIds = orders.map((order) => order.ID);
        this.logger.debug(`订单IDs: ${orderIds.join(", ")}`);
      }

      // 查询订单关联的AI分析小结
      const orderSummaryAiDifys = await this.connection.query(
        `SELECT sa.id, sa.SummaryID, sa.DiagnosisName, sa.Content, sa.Interval, sa.CheckItem, sa.Food, sa.Exercise
         FROM Order_Summary os
         LEFT JOIN Summary_AiDify sa ON os.SummaryID = sa.SummaryID
         WHERE os.OrderID IN (?) AND sa.id IS NOT NULL`,
        [orderIds]
      );

      this.logger.debug(`AI分析小结数量: ${orderSummaryAiDifys?.length || 0}`);

      if (!orderSummaryAiDifys || orderSummaryAiDifys.length === 0) {
        return [];
      }

      const summaryIds = orderSummaryAiDifys.map((os) => os.SummaryID);

      //获取复查数据
      const summaryRecheckList = await this.connection.query(
        `SELECT * FROM Summary_Recheck WHERE summary_id IN (?)`,
        [summaryIds]
      );

      // 组织数据结构
      const summariesAiDify = orderSummaryAiDifys.map((oa) => {
        return {
          id: oa.id,
          summaryId: oa.SummaryID,
          diagnosisName: oa.DiagnosisName,
          content: oa.Content,
          food: oa.Food,
          exercise: oa.Exercise,
          rechecks: summaryRecheckList.filter(
            (sr) => sr.summary_id == oa.SummaryID
          ),
        };
      });

      return summariesAiDify;
    } catch (error) {
      this.logger.error(
        `获取客户AI分析小结失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  async getSurvey(customerId: number): Promise<any> {
    try {
      // 查询客户是否有关联的survey_users记录
      const surveyUser = await this.connection.query(
        `SELECT id FROM survey_users WHERE Customer_ID = ?`,
        [customerId]
      );

      if (!surveyUser || surveyUser.length === 0) {
        return null;
      }

      const surveyUserId = surveyUser[0].id;

      // 查询问卷回答
      const surveyResponse = await this.surveyRepository
        .createQueryBuilder("sr")
        .where("sr.user_id = :userId", { userId: surveyUserId })
        .getOne();

      if (!surveyResponse) {
        return null;
      }

      // 查询问卷分析结果
      const surveyAnalysis = await this.connection.query(
        `SELECT sd.section_name, sd.section_content
         FROM survey_process_status sps
         JOIN survey_dify_results sdr ON sps.dify_result_id = sdr.id
         JOIN survey_dify_sections sd ON sdr.id = sd.dify_result_id
         WHERE sps.user_id = ?`,
        [surveyUserId]
      );

      return {
        surveyResponse: surveyResponse,
        surveyAnalysis: surveyAnalysis || [],
      };
    } catch (error) {
      this.logger.error(`获取客户问卷信息失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findCustomerByOrderId(orderId: number): Promise<Customer> {
    const order = await this.connection.query(
      `SELECT Customer_ID FROM Orders WHERE ID = ?`,
      [orderId]
    );

    if (!order || order.length === 0) {
      throw new NotFoundException(`未找到订单ID为 ${orderId} 的订单`);
    }

    const customerId = order[0].Customer_ID;
    const customer = await this.customerRepository.findOne({
      where: { ID: customerId },
    });

    if (!customer) {
      throw new NotFoundException(
        `未找到订单关联的客户，客户ID：${customerId}`
      );
    }

    return customer;
  }

  async getHealthRecordByOrder(
    orderId: number,
    options: {
      includeBasicInfo?: boolean;
      includeMedicalHistory?: boolean;
      includeMedication?: boolean;
      includeLifestyle?: boolean;
      includePhysicalExam?: boolean;
      includeExam?: boolean;
      includeSurvey?: boolean;
      includeSummaries?: boolean;
      includeSummariesAiDify?: boolean;
    }
  ): Promise<any> {
    try {
      this.logger.log(`根据订单ID ${orderId} 获取健康档案`);

      // 通过订单ID找到客户
      const customer = await this.findCustomerByOrderId(orderId);

      // 调用现有的健康档案获取方法，但直接传入客户ID和订单ID
      return await this.getHealthRecord(
        null,
        null,
        customer.ID,
        orderId,
        options
      );
    } catch (error) {
      this.logger.error(
        `根据订单ID获取健康档案失败: ${error.message}`,
        error.stack
      );
      throw error;
    }
  }

  // 修改原有的getHealthRecord方法，使其支持通过ID或者身份证号+姓名查询
  async getHealthRecord(
    customerNumber?: string,
    name?: string,
    customerId?: number,
    orderId?: number,
    options?: {
      includeBasicInfo?: boolean;
      includeMedicalHistory?: boolean;
      includeMedication?: boolean;
      includeLifestyle?: boolean;
      includePhysicalExam?: boolean;
      includeExam?: boolean;
      includeSurvey?: boolean;
      includeSummaries?: boolean;
      includeSummariesAiDify?: boolean;
    }
  ): Promise<any> {
    try {
      // 默认所有选项都为true
      const defaultOptions = {
        includeBasicInfo: true,
        includeMedicalHistory: true,
        includeMedication: true,
        includeLifestyle: true,
        includePhysicalExam: true,
        includeExam: true,
        includeSurvey: true,
        includeSummaries: true,
        includeSummariesAiDify: true,
        ...options,
      };

      // 根据提供的参数选择查询方式
      let customer: Customer;
      if (customerId) {
        customer = await this.findCustomerById(customerId);
      } else if (customerNumber && name) {
        customer = await this.findCustomerByNumberAndName(customerNumber, name);
      } else {
        throw new Error("缺少必要的查询参数，请提供客户ID或者身份证号+姓名");
      }

      const id = customer.ID;

      const result: any = {};

      // 根据选项获取不同类型的数据
      if (defaultOptions.includeBasicInfo) {
        result.basicInfo = await this.getBasicInfo(id);
      }

      if (defaultOptions.includeMedicalHistory) {
        result.medicalHistory = await this.getMedicalHistory(id);
      }

      if (defaultOptions.includeMedication) {
        result.medication = await this.getMedication(id);
      }

      if (defaultOptions.includeLifestyle) {
        result.lifestyle = await this.getLifestyle(id);
      }

      if (defaultOptions.includePhysicalExam) {
        result.physicalExam = await this.getPhysicalExam(id);
      }

      if (defaultOptions.includeExam) {
        result.exam = await this.getExam(id);
      }

      if (defaultOptions.includeSurvey) {
        result.survey = await this.getSurvey(id);
      }

      if (defaultOptions.includeSummaries) {
        result.summaries = await this.getSummaries(id, orderId);
      }

      if (defaultOptions.includeSummariesAiDify) {
        result.summariesAiDify = await this.getSummariesAiDify(id, orderId);
      }

      return result;
    } catch (error) {
      this.logger.error(`获取健康档案失败: ${error.message}`, error.stack);
      throw error;
    }
  }
}
