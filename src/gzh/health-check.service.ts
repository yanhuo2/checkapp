import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, SelectQueryBuilder } from "typeorm";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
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
import { SummaryRecheck } from "../summary/entities/summary_recheck.entity";
import {
  GetOrderListRequestDto,
  GetExamHistoryRequestDto,
} from "./dto/health-check-request.dto";
import {
  ReportListResponseDto,
  ReportItemDto,
  OrderDetailDto,
  OrderListResponseDto,
  OrderListItemDto,
  ExamDto,
  ExamResultDto,
  SummaryDto,
  ConclusionDto,
  RecheckDto,
  CustomerIdentityDto,
  ExamHistoryResponseDto,
} from "./dto/health-check-api-response.dto";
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
    private readonly summaryExamRepository: Repository<SummaryExamEntity>,
    @InjectRepository(SummaryRecheck)
    private readonly summaryRecheckRepository: Repository<SummaryRecheck>,
    private readonly httpService: HttpService
  ) {}

  /**
   * 从网络地址下载文件
   * @param url 文件的网络地址
   * @param defaultFilename 默认文件名
   * @returns 文件内容、文件名和内容类型
   */
  private async downloadFileFromUrl(
    url: string,
    defaultFilename: string
  ): Promise<{ file: Buffer; filename: string; contentType: string }> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(url, {
          responseType: "arraybuffer",
          timeout: 30000, // 30秒超时
        })
      );

      // 从响应头获取内容类型，默认为 PDF
      const contentType = response.headers["content-type"] || "application/pdf";

      // 从 URL 或响应头获取文件扩展名
      let fileExtension = "pdf";
      const contentDisposition = response.headers["content-disposition"];

      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
        if (filenameMatch) {
          const originalFilename = filenameMatch[1];
          const extMatch = originalFilename.match(/\.([^.]+)$/);
          if (extMatch) {
            fileExtension = extMatch[1];
          }
        }
      } else {
        // 从 URL 获取扩展名
        const urlMatch = url.match(/\.([^./?#]+)(?:[?#]|$)/);
        if (urlMatch) {
          fileExtension = urlMatch[1];
        }
      }

      // 如果默认文件名已经有扩展名，则使用默认文件名
      const filename = defaultFilename.includes(".")
        ? defaultFilename
        : `${defaultFilename}.${fileExtension}`;

      return {
        file: Buffer.from(response.data),
        filename,
        contentType,
      };
    } catch (error) {
      console.error("下载文件失败:", { url, error: error.message });
      if (error.response) {
        throw new BadRequestException(
          `无法下载文件: HTTP ${error.response.status}`
        );
      }
      throw new BadRequestException("无法下载文件，请稍后重试");
    }
  }

  /**
   * 获取报告列表
   */
  async getReports(orderId: number): Promise<ReportListResponseDto> {
    // 查询订单关联的报告
    const orderReviews = await this.orderReviewRepository.find({
      where: { orderId: orderId },
      relations: ["review"],
    });

    const items: ReportItemDto[] = orderReviews.map((orderReview) => ({
      name: orderReview.review.reportName,
      status: orderReview.review.status,
      version: orderReview.review.version,
      generateDateTime: orderReview.review.generateDateTime?.toISOString(),
    }));

    return {
      items,
      totalCount: items.length,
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

    if (!review.reportUrl) {
      throw new NotFoundException("报告文件不存在");
    }

    try {
      // 从网络地址下载文件
      const response = await firstValueFrom(
        this.httpService.get(review.reportUrl, {
          responseType: "arraybuffer",
          timeout: 30000, // 30秒超时
        })
      );

      // 从响应头获取内容类型，默认为 PDF
      const contentType = response.headers["content-type"] || "application/pdf";

      // 从 URL 或响应头获取文件扩展名
      let fileExtension = "pdf";
      const contentDisposition = response.headers["content-disposition"];
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
        if (filenameMatch) {
          const originalFilename = filenameMatch[1];
          const extMatch = originalFilename.match(/\.([^.]+)$/);
          if (extMatch) {
            fileExtension = extMatch[1];
          }
        }
      } else {
        // 从 URL 获取扩展名
        const urlMatch = review.reportUrl.match(/\.([^./?#]+)(?:[?#]|$)/);
        if (urlMatch) {
          fileExtension = urlMatch[1];
        }
      }

      // 如果原始文件名已经有扩展名，则使用原始文件名
      const filename = name.includes(".") ? name : `${name}.${fileExtension}`;

      return {
        file: Buffer.from(response.data),
        filename,
        contentType,
      };
    } catch (error) {
      console.error("下载报告失败:", error);
      if (error.response) {
        throw new BadRequestException(
          `无法下载报告文件: HTTP ${error.response.status}`
        );
      }
      throw new BadRequestException("无法下载报告文件，请稍后重试");
    }
  }

  /**
   * 获取订单详情
   */
  async getOrderDetail(id: number): Promise<OrderDetailDto> {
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
      id: order.ID.toString(),
      tenantId: undefined,
      code: order.orderCode,
      patientId: undefined,
      customerName: order.customer.name,
      customerGender: order.customer.gender,
      customerDob:
        order.customer.birthday &&
        new Date(order.customer.birthday)?.toISOString().split("T")[0],
      customerIdentity,
      contactName: order.customer.emergency_contact,
      contactPhone: customerPhone?.phone || "",
      contactAddress: order.customer.address,
      isVIP: Boolean(order.isVip),
      orderType: order.orderType,
      checkGroupId: order.checkGroupId,
      checkGroupName: order.checkGroupName,
      companyId: undefined,
      companyName: undefined,
      deptName: undefined,
      pkgId: undefined,
      pkgName: order.pkgName,
      cost: order.cost,
      charge: order.charge,
      createDateTime: order.orderTime.toISOString(),
      regDateTime: undefined,
      checkDateTime: undefined,
      completedDateTime: order.orderTime.toISOString(),
      abnormalCount: 0,
      exams,
      summaries,
      conclusions,
    };
  }

  /**
   * 测试方法：直接查询所有订单
   */
  async testGetAllOrders(): Promise<any> {
    try {
      console.log("=== 测试：直接查询所有订单 ===");

      // 1. 不带关联查询
      const ordersWithoutJoin = await this.orderRepository
        .createQueryBuilder("order")
        .limit(5)
        .getMany();
      console.log("不带关联的订单数量:", ordersWithoutJoin.length);
      if (ordersWithoutJoin.length > 0) {
        console.log(
          "第一条订单:",
          JSON.stringify(ordersWithoutJoin[0], null, 2)
        );
      }

      // 2. 带关联查询
      const ordersWithJoin = await this.orderRepository
        .createQueryBuilder("order")
        .leftJoinAndSelect("order.customer", "customer")
        .limit(5)
        .getMany();
      console.log("带关联的订单数量:", ordersWithJoin.length);
      if (ordersWithJoin.length > 0) {
        console.log(
          "第一条订单（带客户）:",
          JSON.stringify(
            {
              orderId: ordersWithJoin[0].ID,
              orderCode: ordersWithJoin[0].orderCode,
              customerId: ordersWithJoin[0].userId,
              customer: ordersWithJoin[0].customer,
            },
            null,
            2
          )
        );
      }

      // 3. 检查客户表
      const customerCount = await this.customerRepository.count();
      console.log("客户表总数:", customerCount);

      return {
        ordersWithoutJoin: ordersWithoutJoin.length,
        ordersWithJoin: ordersWithJoin.length,
        customerCount,
      };
    } catch (error) {
      console.error("测试查询失败:", error);
      throw error;
    }
  }

  /**
   * 获取订单列表
   */
  async getOrderList(
    query: GetOrderListRequestDto
  ): Promise<OrderListResponseDto> {
    try {
      console.log("Service received query:", JSON.stringify(query));
      const { skipCount = 0, maxResultCount = 10 } = query;
      const skip = Math.max(0, skipCount);
      const limit = Math.max(1, maxResultCount);
      console.log("Processed pagination:", { skip, limit });

      // 先测试不带任何条件的查询
      let queryBuilder = this.orderRepository
        .createQueryBuilder("order")
        .leftJoinAndSelect("order.customer", "customer");

      console.log("=== 开始构建查询 ===");
      console.log("初始查询条件:", query);

      // 添加查询条件 - 使用 LIKE 进行模糊匹配
      if (query.code) {
        console.log("添加订单号条件:", query.code);
        queryBuilder = queryBuilder.andWhere("order.orderCode LIKE :code", {
          code: `%${query.code}%`,
        });
      }

      if (query.customerName) {
        console.log("添加客户姓名条件:", query.customerName);
        queryBuilder = queryBuilder.andWhere(
          "customer.name LIKE :customerName",
          {
            customerName: `%${query.customerName}%`,
          }
        );
      }

      if (query.customerIdentity) {
        console.log("添加身份证号条件:", query.customerIdentity);
        queryBuilder = queryBuilder.andWhere(
          "customer.customerNumber LIKE :customerIdentity",
          {
            customerIdentity: `%${query.customerIdentity}%`,
          }
        );
      }

      // 时间范围查询
      if (query.startDateTime || query.endDateTime) {
        // 根据 timePeriodType 选择时间字段
        let timeField = "order.orderTime"; // 默认使用创建时间
        if (query.timePeriodType === "completedTime") {
          timeField = "order.completedTime"; // 使用完成时间
        }

        console.log("添加时间范围条件:", {
          timePeriodType: query.timePeriodType,
          timeField,
          start: query.startDateTime,
          end: query.endDateTime,
        });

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

      console.log("=== 生成的SQL ===");
      console.log("SQL:", queryBuilder.getSql());
      console.log("参数:", queryBuilder.getParameters());

      // 获取总数
      const totalCount = await queryBuilder.getCount();
      console.log("带条件的总数:", totalCount);

      // 分页查询
      const orders = await queryBuilder
        .orderBy("order.orderTime", "DESC")
        .skip(skip)
        .take(limit)
        .getMany();

      console.log("Orders found:", orders.length);

      const items: OrderListItemDto[] = orders.map((order) => {
        const customerIdentity: CustomerIdentityDto = {
          idType: "身份证",
          idNumber: order.customer?.customerNumber || "",
        };

        return {
          id: order.ID.toString(),
          tenantId: undefined,
          code: order.orderCode,
          patientId: undefined,
          customerName: order.customer?.name || "",
          customerGender: order.customer?.gender || "",
          customerDob:
            order.customer?.birthday &&
            new Date(order.customer?.birthday)?.toISOString().split("T")[0],
          customerIdentity,
          contactName: order.customer?.emergency_contact,
          contactPhone: undefined,
          contactAddress: order.customer?.address,
          isVIP: Boolean(order.isVip),
          orderType: order.orderType,
          checkGroupId: order.checkGroupId,
          checkGroupName: order.checkGroupName,
          companyId: undefined,
          companyName: undefined,
          deptName: undefined,
          pkgId: undefined,
          pkgName: order.pkgName,
          cost: order.cost,
          charge: order.charge,
          createDateTime: order.orderTime.toISOString(),
          regDateTime: undefined,
          checkDateTime: undefined,
          completedDateTime: order.orderTime.toISOString(),
          abnormalCount: 0,
        };
      });

      return {
        items,
        totalCount,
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

    // 通过Order_Exam关联表查询orderId
    const orderExam = await this.examRepository
      .createQueryBuilder("exam")
      .leftJoin("Order_Exam", "oe", "oe.ExamID = exam.ID")
      .select("oe.OrderID", "orderId")
      .where("exam.ID = :examId", { examId: id })
      .getRawOne();

    // 获取检查结果详情
    const examDetails = await this.examDetailsRepository.find({
      where: { Exam_Main_ID: id },
      order: { Sort: "ASC" },
    });

    // 判断是否所有的unit都没有数据
    // const hasAnyUnit = examDetails.some(
    //   (detail) => detail.Unit && detail.Unit.trim() !== ""
    // );
    // const itemDataType = hasAnyUnit ? "数据" : "普通";

    // 判断是否为影像类型（医技）
    const unitType = this.isImagingType(examDetails) ? "医技" : "";

    const results: ExamResultDto[] = examDetails.map((detail) => ({
      id: detail.ID.toString(),
      itemName: detail.Item_Name,
      textValue: detail.Text_Value,
      diagnosis: detail.Diagnosis,
      unit: detail.Unit,
      refRange: detail.Ref_Range,
      hint: detail.Hint,
      resultFlag: detail.Result_Flag,
      isRisk: Boolean(detail.Is_Risk),
      sort: detail.Sort,
      itemDataType: detail.Ref_Range ? "数据" : "普通",
    }));

    return {
      id: exam.ID.toString(),
      tenantId: undefined,
      orderId: orderExam?.orderId?.toString() || "",
      name: exam.Exam_Name,
      unitType,
      unionId: exam.Exam_Name,
      reportDateTime: exam.Report_Datetime?.toISOString(),
      reviewDateTime: exam.Review_Datetime?.toISOString(),
      haveReport: Boolean(exam.ReportURL),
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

    if (!exam.ReportURL) {
      throw new NotFoundException("检查单报告不存在");
    }

    try {
      // 从网络地址下载文件
      const response = await firstValueFrom(
        this.httpService.get(exam.ReportURL, {
          responseType: "arraybuffer",
          timeout: 30000, // 30秒超时
        })
      );

      // 从 URL 获取文件扩展名
      let fileExtension = "pdf";
      const urlMatch = exam.ReportURL.match(/\.([^./?#]+)(?:[?#]|$)/);
      if (urlMatch) {
        fileExtension = urlMatch[1].toLowerCase();
      }

      // 从响应���获取内容类型
      let contentType = response.headers["content-type"];

      // 如果响应头没有 content-type，根据文件扩展名设置
      if (!contentType) {
        const contentTypeMap: Record<string, string> = {
          pdf: "application/pdf",
          jpg: "image/jpeg",
          jpeg: "image/jpeg",
          png: "image/png",
          gif: "image/gif",
          bmp: "image/bmp",
          doc: "application/msword",
          docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          xls: "application/vnd.ms-excel",
          xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        };
        contentType =
          contentTypeMap[fileExtension] || "application/octet-stream";
      }

      console.log("下载检查单报告:", {
        examName: exam.Exam_Name,
        reportURL: exam.ReportURL,
        fileExtension,
        contentType,
        responseContentType: response.headers["content-type"],
      });

      return {
        file: Buffer.from(response.data),
        filename: `${exam.Exam_Name}.${fileExtension}`,
        contentType,
      };
    } catch (error) {
      console.error("下载检查单报告失败:", error);
      if (error.response) {
        throw new BadRequestException(
          `无法下载报告文件: HTTP ${error.response.status}`
        );
      }
      throw new BadRequestException("无法下载报告文件，请稍后重试");
    }
  }

  /**
   * 获取检查单报告URL（用于微信浏览器预览）
   */
  async getExamReportUrl(
    id: number
  ): Promise<{ url: string; filename: string; fileType: string }> {
    const exam = await this.examRepository.findOne({
      where: { ID: id },
    });

    if (!exam) {
      throw new NotFoundException("检查单不存在");
    }

    if (!exam.ReportURL) {
      throw new NotFoundException("检查单报告不存在");
    }

    // 从 URL 获取文件扩展名
    let fileExtension = "pdf";
    const urlMatch = exam.ReportURL.match(/\.([^./?#]+)(?:[?#]|$)/);
    if (urlMatch) {
      fileExtension = urlMatch[1].toLowerCase();
    }

    return {
      url: exam.ReportURL,
      filename: `${exam.Exam_Name}.${fileExtension}`,
      fileType: fileExtension,
    };
  }

  /**
   * 查询检查历史记录
   */
  async getExamHistory(
    query: GetExamHistoryRequestDto
  ): Promise<ExamHistoryResponseDto> {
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

    // 根据检查项目名称（unionId）过滤
    if (query.unionId) {
      queryBuilder = queryBuilder.andWhere("exam.Exam_Name = :examName", {
        examName: query.unionId,
      });
    }

    // 获取检查记录及其关联的订单ID，按报告时间倒序排列
    const examsWithOrder = await queryBuilder
      .select([
        "exam.ID",
        "exam.Exam_Name",
        "exam.Report_Datetime",
        "exam.Review_Datetime",
        "exam.ReportURL",
        "oe.OrderID",
      ])
      .orderBy("exam.Report_Datetime", "DESC")
      .getRawMany();

    const items: ExamDto[] = [];

    for (const examRaw of examsWithOrder) {
      // 获取检查结果详情
      const examDetails = await this.examDetailsRepository.find({
        where: { Exam_Main_ID: examRaw.exam_ID },
        order: { Sort: "ASC" },
      });

      // 判断是否为影像类型（医技）
      const unitType = this.isImagingType(examDetails) ? "医技" : "";

      const results: ExamResultDto[] = examDetails.map((detail) => ({
        id: detail.ID.toString(),
        itemName: detail.Item_Name,
        textValue: detail.Text_Value,
        diagnosis: detail.Diagnosis,
        unit: detail.Unit,
        refRange: detail.Ref_Range,
        hint: detail.Hint,
        resultFlag: detail.Result_Flag,
        isRisk: Boolean(detail.Is_Risk),
        sort: detail.Sort,
        itemDataType: detail.Ref_Range ? "数据" : "普通",
      }));

      items.push({
        id: examRaw.exam_ID.toString(),
        tenantId: undefined,
        orderId: examRaw.oe_OrderID?.toString() || "",
        name: examRaw.exam_Exam_Name,
        unitType,
        unionId: examRaw.exam_Exam_Name,
        reportDateTime: examRaw.exam_Report_Datetime?.toISOString(),
        reviewDateTime: examRaw.exam_Review_Datetime?.toISOString(),
        haveReport: Boolean(examRaw.exam_ReportURL),
        results,
      });
    }

    return {
      items,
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

      // 判断是否为影像类型（医技）
      const unitType = this.isImagingType(examDetails) ? "医技" : "";

      const results: ExamResultDto[] = examDetails.map((detail) => ({
        id: detail.ID.toString(),
        itemName: detail.Item_Name,
        textValue: detail.Text_Value,
        diagnosis: detail.Diagnosis,
        unit: detail.Unit,
        refRange: detail.Ref_Range,
        hint: detail.Hint,
        resultFlag: detail.Result_Flag,
        isRisk: Boolean(detail.Is_Risk),
        sort: detail.Sort,
        itemDataType: detail.Ref_Range ? "数据" : "普通",
      }));

      exams.push({
        id: exam.ID.toString(),
        tenantId: undefined,
        orderId: orderId.toString(),
        name: exam.Exam_Name,
        unitType,
        unionId: exam.Exam_Name,
        reportDateTime: exam.Report_Datetime?.toISOString(),
        reviewDateTime: exam.Review_Datetime?.toISOString(),
        haveReport: Boolean(exam.ReportURL),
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

    const summaries: SummaryDto[] = [];

    for (const orderSummary of orderSummaries) {
      const summary = orderSummary.summary;

      // 查询复查建议
      const summaryRechecks = await this.summaryRecheckRepository.find({
        where: { summaryId: summary.ID },
      });

      const rechecks: RecheckDto[] = summaryRechecks.map((recheck) => ({
        monthes: recheck.months,
        unionName: recheck.unionNames,
      }));

      summaries.push({
        id: summary.ID.toString(),
        diagnosisName: summary.diagnosisName,
        summaryAdvise: summary.summaryAdvise,
        consultAdvise: summary.consultAdvise,
        isCritical: false,
        sort: summary.sort,
        rechecks,
        level: 1,
      });
    }

    return summaries;
  }

  /**
   * 判断是否为影像类型检查（医技）
   * 影像类型特征：
   * 1. 单条明细，或多条明细但只有第一个有数据
   * 2. 第一条有 Text_Value 或 Diagnosis 字段
   * 3. 第一条的 Unit 和 Ref_Range 为空（影像检查通常没有单位和参考范围）
   * 4. 其他明细（如果有）都是空的（Item_Name、Text_Value、Diagnosis等都为空）
   */
  private isImagingType(details: ExamDetails[]): boolean {
    if (!details || details.length === 0) {
      return false;
    }

    const firstDetail = details[0];

    // 检查第一条是否符合影像检查特征
    const firstIsImaging =
      firstDetail &&
      (!firstDetail.Unit || firstDetail.Unit.trim() === "") &&
      (!firstDetail.Ref_Range || firstDetail.Ref_Range.trim() === "") &&
      ((firstDetail.Text_Value && firstDetail.Text_Value.trim() !== "") ||
        (firstDetail.Diagnosis && firstDetail.Diagnosis.trim() !== ""));

    if (!firstIsImaging) {
      return false;
    }

    // 如果只有一条明细，直接返回 true
    if (details.length === 1) {
      return true;
    }

    // 如果有多条明细，检查其他明细是否都是空的
    for (let i = 1; i < details.length; i++) {
      const detail = details[i];
      if (!detail) continue;

      // 检查是否有任何有效数据
      const hasItemName = detail.Item_Name && detail.Item_Name.trim() !== "";
      const hasTextValue = detail.Text_Value && detail.Text_Value.trim() !== "";
      const hasDiagnosis = detail.Diagnosis && detail.Diagnosis.trim() !== "";

      // 如果有任何有效数据，说明不是纯空记录
      if (hasItemName || hasTextValue || hasDiagnosis) {
        return false;
      }
    }

    // 所有其他明细都是空的，认为是影像检查
    return true;
  }
}
