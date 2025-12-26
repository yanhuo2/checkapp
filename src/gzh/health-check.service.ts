import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, SelectQueryBuilder } from "typeorm";
import { Order } from "../order/entities/order.entity";
import { Customer } from "../customer/entities/customer.entity";
import { CustomerPhoneEntity } from "../data-sync/entities/customer-phone.entity";
import { ExamEntity } from "../data-sync/entities/exam.entity";
import { ExamDetails } from "../exam/entities/exam-details.entity";
import { SummaryEntity } from "../data-sync/entities/summary.entity";
import { ReviewEntity } from "../data-sync/entities/review.entity";
import { OrderReviewEntity } from "../data-sync/entities/order-review.entity";
import { OrderSummaryEntity } from "../data-sync/entities/order-summary.entity";
import { SummaryExamEntity } from "../data-sync/entities/summary-exam.entity";
import {
  GetOrderListRequestDto,
  GetExamHistoryRequestDto,
  TimePeriodType,
} from "./dto/health-check-request.dto";
import {
  OrderDetailResponseDto,
  ReportDto,
  ExamDto,
  ExamResultDto,
  SummaryDto,
  ConclusionDto,
  RecheckDto,
  CustomerIdentityDto,
} from "./dto/health-check-report.dto";
import {
  PagedDataDto,
  OrderListItemDto,
  ExamHistoryItemDto,
} from "./dto/health-check-response.dto";
import * as fs from "fs";
import * as path from "path";

@Injectable()
export class HealthCheckService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(CustomerPhoneEntity)
    private readonly customerPhoneRepository: Repository<CustomerPhoneEntity>,
    @InjectRepository(ExamEntity)
    private readonly examRepository: Repository<ExamEntity>,
    @InjectRepository(ExamDetails)
    private readonly examDetailsRepository: Repository<ExamDetails>,
    @InjectRepository(SummaryEntity)
    private readonly summaryRepository: Repository<SummaryEntity>,
    @InjectRepository(ReviewEntity)
    private readonly reviewRepository: Repository<ReviewEntity>,
    @InjectRepository(OrderReviewEntity)
    private readonly orderReviewRepository: Repository<OrderReviewEntity>,
    @InjectRepository(OrderSummaryEntity)
    private readonly orderSummaryRepository: Repository<OrderSummaryEntity>,
    @InjectRepository(SummaryExamEntity)
    private readonly summaryExamRepository: Repository<SummaryExamEntity>
  ) {}

  /**
   * 获取报告列表
   */
  async getReports(
    orderId: number
  ): Promise<{ reports: ReportDto[]; totalCount: number }> {
    // 查询订单关联的报告
    const orderReviews = await this.orderReviewRepository.find({
      where: { orderId: orderId },
      relations: ["review"],
    });

    const reports: ReportDto[] = orderReviews.map((orderReview) => ({
      id: orderReview.review.ID,
      name: orderReview.review.reportName,
      url: orderReview.review.reportUrl,
      status: orderReview.review.status,
      version: orderReview.review.version,
      generateTime: orderReview.review.generateDateTime?.toISOString() || "",
    }));

    return {
      reports,
      totalCount: reports.length,
    };
  }

  /**
   * 下载报告
   */
  async downloadReport(
    orderId: number,
    name: string
  ): Promise<{ file: Buffer; filename: string; contentType: string }> {
    // 查找对应的报告
    const orderReview = await this.orderReviewRepository.findOne({
      where: { orderId: orderId },
      relations: ["review"],
    });

    if (!orderReview) {
      throw new NotFoundException("报告不存在");
    }

    const review = orderReview.review;
    if (review.reportName !== name) {
      throw new NotFoundException("指定的报告不存在");
    }

    // 这里应该根据实际的文件存储方式来获取文件
    // 示例：从文件系统读取
    try {
      const filePath = review.reportUrl; // 假设URL是文件路径
      const file = fs.readFileSync(filePath);

      return {
        file,
        filename: name,
        contentType: "application/pdf",
      };
    } catch (error) {
      throw new NotFoundException("文件不存在或无法访问");
    }
  }

  /**
   * 获取订单详情
   */
  async getOrderDetail(id: number): Promise<OrderDetailResponseDto> {
    // 查询订单基本信息
    const order = await this.orderRepository.findOne({
      where: { ID: id },
      relations: ["customer"],
    });

    if (!order) {
      throw new NotFoundException("订单不存在");
    }

    // 获取客户电话
    const customerPhone = await this.customerPhoneRepository.findOne({
      where: { customerId: order.customer.ID },
    });

    // 获取检查信息
    const exams = await this.getOrderExams(id);

    // 获取小结信息
    const summaries = await this.getOrderSummaries(id);

    // 获取结论信息（暂时返回空数组，因为结论实体尚未实现）
    const conclusions: ConclusionDto[] = [];

    const customerIdentity: CustomerIdentityDto = {
      idType: "身份证",
      idNumber: order.customer.customerNumber,
    };

    return {
      id: order.ID,
      code: order.orderCode,
      createDateTime: undefined, // 缺失字段
      completedDateTime: order.orderTime.toISOString(),
      orderType: order.orderType,
      checkGroupId: order.checkGroupId,
      checkGroupName: order.checkGroupName,
      pkgId: undefined, // 缺失字段
      pkgName: order.pkgName,
      cost: order.cost,
      charge: order.charge,
      isVIP: Boolean(order.isVip),
      customerName: order.customer.name,
      customerGender: order.customer.gender,
      customerDob: order.customer.birthday.toISOString().split("T")[0],
      customerIdentity,
      contactName: order.customer.emergency_contact,
      contactPhone: customerPhone?.phone || "",
      contactAddress: order.customer.address,
      exams,
      summaries,
      conclusions,
    };
  }

  /**
   * 获取订单列表
   */
  async getOrderList(
    query: GetOrderListRequestDto
  ): Promise<PagedDataDto<OrderListItemDto>> {
    try {
      console.log("Service received query:", JSON.stringify(query));
      const { skipCount = 0, maxResultCount = 10 } = query;
      const skip = Math.max(0, skipCount);
      const limit = Math.max(1, maxResultCount);
      console.log("Processed pagination:", { skip, limit });

      let queryBuilder = this.orderRepository
        .createQueryBuilder("order")
        .leftJoinAndSelect("order.customer", "customer");

      // 添加查询条件
      if (query.code) {
        queryBuilder = queryBuilder.andWhere("order.orderCode = :code", {
          code: query.code,
        });
      }

      if (query.customerName) {
        queryBuilder = queryBuilder.andWhere("customer.name = :customerName", {
          customerName: query.customerName,
        });
      }

      if (query.customerIdentity) {
        queryBuilder = queryBuilder.andWhere(
          "customer.customerNumber = :customerIdentity",
          {
            customerIdentity: query.customerIdentity,
          }
        );
      }

      // 时间范围查询
      if (query.startDateTime || query.endDateTime) {
        const timeField =
          query.timePeriodType === TimePeriodType.CREATE_TIME
            ? "order.orderTime"
            : "order.orderTime";

        if (query.startDateTime) {
          queryBuilder = queryBuilder.andWhere(
            `${timeField} >= :startDateTime`,
            {
              startDateTime: query.startDateTime,
            }
          );
        }

        if (query.endDateTime) {
          queryBuilder = queryBuilder.andWhere(`${timeField} <= :endDateTime`, {
            endDateTime: query.endDateTime,
          });
        }
      }

      // 获取总数
      const totalCount = await queryBuilder.getCount();

      // 分页查询
      const orders = await queryBuilder
        .orderBy("order.orderTime", "DESC")
        .skip(skip)
        .take(limit)
        .getMany();

      const list: OrderListItemDto[] = orders.map((order) => ({
        id: order.ID,
        code: order.orderCode,
        createDateTime: undefined, // 缺失字段
        completedDateTime: order.orderTime.toISOString(),
        orderType: order.orderType,
        checkGroupName: order.checkGroupName,
        pkgName: order.pkgName,
        cost: order.cost,
        charge: order.charge,
        isVIP: Boolean(order.isVip),
        customerName: order.customer.name,
        customerGender: order.customer.gender,
      }));

      const totalPages = Math.ceil(totalCount / limit);

      return {
        list,
        pagination: {
          page: Math.floor(skip / limit) + 1,
          pageSize: limit,
          totalCount,
          totalPages,
        },
      };
    } catch (error) {
      console.error("Error in getOrderList service:", error);
      throw error;
    }
  }

  /**
   * 获取检查单详情
   */
  async getExamDetail(id: number): Promise<ExamDto> {
    const exam = await this.examRepository.findOne({
      where: { ID: id },
    });

    if (!exam) {
      throw new NotFoundException("检查单不存在");
    }

    // 获取检查结果详情
    const examDetails = await this.examDetailsRepository.find({
      where: { Exam_Main_ID: id },
      order: { Sort: "ASC" },
    });

    const results: ExamResultDto[] = examDetails.map((detail) => ({
      id: detail.ID,
      itemName: detail.Item_Name,
      textValue: detail.Text_Value,
      diagnosis: detail.Diagnosis,
      unit: detail.Unit,
      referenceRange: detail.Ref_Range,
      hint: detail.Hint,
      valueFlag: detail.Result_Flag,
      isPositive: Boolean(detail.Is_Risk),
      sort: detail.Sort,
    }));

    return {
      id: exam.ID,
      name: exam.Exam_Name,
      reportDateTime: exam.Report_Datetime?.toISOString() || "",
      reviewDateTime: exam.Review_Datetime?.toISOString(),
      results,
    };
  }

  /**
   * 下载检查单
   */
  async downloadExam(
    id: number
  ): Promise<{ file: Buffer; filename: string; contentType: string }> {
    const exam = await this.examRepository.findOne({
      where: { ID: id },
    });

    if (!exam) {
      throw new NotFoundException("检查单不存在");
    }

    // 这里应该根据实际的文件存储方式来获取文件
    // 示例：从文件系统读取
    try {
      const filePath = exam.ReportURL; // 假设URL是文件路径
      const file = fs.readFileSync(filePath);

      return {
        file,
        filename: `${exam.Exam_Name}.pdf`,
        contentType: "application/pdf",
      };
    } catch (error) {
      throw new NotFoundException("文件不存在或无法访问");
    }
  }

  /**
   * 查询检查历史记录
   */
  async getExamHistory(
    query: GetExamHistoryRequestDto
  ): Promise<{ exams: ExamHistoryItemDto[]; totalCount: number }> {
    // 根据客户信息查找客户
    const customer = await this.customerRepository.findOne({
      where: {
        name: query.customerName,
        customerNumber: query.customerIdentity,
      },
    });

    if (!customer) {
      throw new NotFoundException("客户不存在");
    }

    // 查询客户的检查记录
    let queryBuilder = this.examRepository
      .createQueryBuilder("exam")
      .leftJoin("Order_Exam", "oe", "oe.ExamID = exam.ID")
      .leftJoin("Orders", "order", "order.ID = oe.OrderID")
      .where("order.Customer_ID = :customerId", { customerId: customer.ID });

    if (query.unionId) {
      // 这里需要根据实际的组套字段来查询
      // 暂时跳过，因为ExamEntity中没有unionId字段
    }

    const exams = await queryBuilder.getMany();

    const examHistoryItems: ExamHistoryItemDto[] = exams.map((exam) => ({
      id: exam.ID,
      name: exam.Exam_Name,
      examDateTime: exam.Report_Datetime?.toISOString() || "",
      reportDateTime: exam.Report_Datetime?.toISOString() || "",
      reviewDateTime: exam.Review_Datetime?.toISOString(),
      unitType: undefined, // 缺失字段
      unionId: query.unionId,
      haveReport: Boolean(exam.ReportURL),
    }));

    return {
      exams: examHistoryItems,
      totalCount: examHistoryItems.length,
    };
  }

  /**
   * 获取订单的检查信息
   */
  private async getOrderExams(orderId: number): Promise<ExamDto[]> {
    // 通过Order_Exam关联表查询
    const orderExams = await this.examRepository
      .createQueryBuilder("exam")
      .leftJoin("Order_Exam", "oe", "oe.ExamID = exam.ID")
      .where("oe.OrderID = :orderId", { orderId })
      .getMany();

    const exams: ExamDto[] = [];

    for (const exam of orderExams) {
      // 获取检查结果详情
      const examDetails = await this.examDetailsRepository.find({
        where: { Exam_Main_ID: exam.ID },
        order: { Sort: "ASC" },
      });

      const results: ExamResultDto[] = examDetails.map((detail) => ({
        id: detail.ID,
        itemName: detail.Item_Name,
        textValue: detail.Text_Value,
        diagnosis: detail.Diagnosis,
        unit: detail.Unit,
        referenceRange: detail.Ref_Range,
        hint: detail.Hint,
        valueFlag: detail.Result_Flag,
        isPositive: Boolean(detail.Is_Risk),
        sort: detail.Sort,
      }));

      exams.push({
        id: exam.ID,
        name: exam.Exam_Name,
        reportDateTime: exam.Report_Datetime?.toISOString() || "",
        reviewDateTime: exam.Review_Datetime?.toISOString(),
        results,
      });
    }

    return exams;
  }

  /**
   * 获取订单的小结信息
   */
  private async getOrderSummaries(orderId: number): Promise<SummaryDto[]> {
    // 通过Order_Summary关联表查询
    const orderSummaries = await this.orderSummaryRepository.find({
      where: { orderId: orderId },
      relations: ["summary"],
    });

    const summaries: SummaryDto[] = orderSummaries.map((orderSummary) => {
      const summary = orderSummary.summary;

      // 复查建议暂时返回空数组，因为相关实体尚未实现
      const rechecks: RecheckDto[] = [];

      return {
        id: summary.ID,
        diagnosisCode: summary.diagnosisCode,
        diagnosisName: summary.diagnosisName,
        isCritical: false, // 缺失字段
        level: 1, // 缺失字段
        summaryAdvise: summary.summaryAdvise,
        consultAdvise: summary.consultAdvise,
        rechecks,
        sort: summary.sort,
      };
    });

    return summaries;
  }
}
