import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ReviewEntity } from "../../data-sync/entities/review.entity";
import { OrderReviewEntity } from "../../data-sync/entities/order-review.entity";
import { Order } from "../../order/entities/order.entity";
import { Customer } from "../../customer/entities/customer.entity";
import { HospitalSystemApi } from "../../hospital/entities/hospital-system-api.entity";
import { cleanTrimForString } from "src/common/utils/helper.util";
import { ConfigService } from "@nestjs/config";

/**
 * Review业务逻辑服务
 */
@Injectable()
export class ReviewBusinessService {
  constructor(
    @InjectRepository(ReviewEntity)
    private reviewRepository: Repository<ReviewEntity>,
    @InjectRepository(OrderReviewEntity)
    private orderReviewRepository: Repository<OrderReviewEntity>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(HospitalSystemApi)
    private hospitalSystemApiRepository: Repository<HospitalSystemApi>,
    private readonly configService: ConfigService,
  ) {}

  /**
   * 验证订单和客户信息
   * @param orderCode 订单号
   * @param customerName 客户姓名
   * @returns 订单信息
   */
  async validateOrderAndCustomer(
    orderCode: string,
    customerName: string
  ): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { orderCode },
      relations: ["customer"],
    });

    if (!order) {
      throw new NotFoundException(`未找到订单号为 ${orderCode} 的订单`);
    }
    if (
      cleanTrimForString(order.customer.name) !==
      cleanTrimForString(customerName)
    ) {
      throw new BadRequestException(
        `订单号 ${orderCode} 对应的客户姓名不匹配，期望: ${cleanTrimForString(order.customer.name)}，实际: ${cleanTrimForString(customerName)}`
      );
    }

    return order;
  }

  /**
   * 检查文件hash是否已存在
   * @param fileHash 文件hash值
   * @returns 是否存在
   */
  async checkFileHashExists(fileHash: string): Promise<boolean> {
    const existingReview = await this.reviewRepository.findOne({
      where: { reportName: fileHash },
    });

    return !!existingReview;
  }

  /**
   * 检查文件hash是否已存在，如果存在则抛出异常
   * @param fileHash 文件hash值
   */
  async checkFileHashExistsOrThrow(fileHash: string): Promise<void> {
    const existingReview = await this.reviewRepository.findOne({
      where: { reportName: fileHash },
    });

    if (existingReview) {
      throw new BadRequestException(
        `该文件已存在，hash: ${fileHash}，Review ID: ${existingReview.ID}`
      );
    }
  }

  /**
   * 根据fileHash查找Review
   * @param fileHash 文件hash值
   * @returns Review记录或null
   */
  async findReviewByHash(fileHash: string): Promise<ReviewEntity | null> {
    return await this.reviewRepository.findOne({
      where: { reportName: fileHash },
    });
  }

  /**
   * 保存Review记录
   * @param review Review实体
   * @returns 保存后的Review
   */
  async saveReview(review: ReviewEntity): Promise<ReviewEntity> {
    return await this.reviewRepository.save(review);
  }

  /**
   * 获取医院系统API配置
   * @returns 医院系统API配置
   */
  async getHospitalSystemApi(): Promise<HospitalSystemApi> {
    const hospitalSystemApiId = this.configService.get('HOSPITAL_SYSTEM_API_ID');
    const hospitalSystemApi = await this.hospitalSystemApiRepository.findOne({
      where: { ID: hospitalSystemApiId },
    });

    if (!hospitalSystemApi) {
      throw new NotFoundException(`未找到ID为${hospitalSystemApiId}的hospital_system_api配置`);
    }

    return hospitalSystemApi;
  }

  /**
   * 获取或创建Review记录
   * 如果fileHash已存在，返回已存在的Review（同时更新reportUrl）
   * 如果不存在，创建新的Review
   * @param fileHash 文件hash值
   * @param reportUrl 报告URL
   * @param hospitalSystemApi 医院系统API配置
   * @returns Review记录
   */
  async getOrCreateReview(
    fileHash: string,
    reportUrl: string,
    hospitalSystemApi: HospitalSystemApi
  ): Promise<ReviewEntity> {
    const existingReview = await this.reviewRepository.findOne({
      where: { reportName: fileHash },
    });

    if (existingReview) {
      // 存在则更新reportUrl（因为路径可能不同）
      existingReview.reportUrl = reportUrl;
      existingReview.generateDateTime = new Date();
      return await this.reviewRepository.save(existingReview);
    }

    // 不存在则创建新的
    const review = this.reviewRepository.create({
      reportName: fileHash,
      reportUrl,
      hospitalId: hospitalSystemApi.hospitalId,
      systemId: hospitalSystemApi.systemId,
      apiId: hospitalSystemApi.ID,
      generateDateTime: new Date(),
    });

    return await this.reviewRepository.save(review);
  }

  /**
   * 创建Review记录
   * @param fileHash 文件hash值
   * @param reportUrl 报告URL
   * @param hospitalSystemApi 医院系统API配置
   * @returns 创建的Review记录
   */
  async createReview(
    fileHash: string,
    reportUrl: string,
    hospitalSystemApi: HospitalSystemApi
  ): Promise<ReviewEntity> {
    const review = this.reviewRepository.create({
      reportName: fileHash,
      reportUrl,
      hospitalId: hospitalSystemApi.hospitalId,
      systemId: hospitalSystemApi.systemId,
      apiId: hospitalSystemApi.ID,
      generateDateTime: new Date(),
    });

    return await this.reviewRepository.save(review);
  }

  /**
   * 检查订单是否已关联该Review
   * @param orderId 订单ID
   * @param reviewId Review ID
   * @returns 是否已关联
   */
  async isOrderReviewExists(
    orderId: number,
    reviewId: number
  ): Promise<boolean> {
    const existing = await this.orderReviewRepository.findOne({
      where: { orderId, reviewId },
    });
    return !!existing;
  }

  /**
   * 创建订单与Review的关联记录
   * @param orderId 订单ID
   * @param reviewId Review ID
   * @param hospitalSystemApi 医院系统API配置
   * @returns 创建的关联记录
   */
  async createOrderReview(
    orderId: number,
    reviewId: number,
    hospitalSystemApi: HospitalSystemApi
  ): Promise<OrderReviewEntity> {
    const orderReview = this.orderReviewRepository.create({
      orderId,
      reviewId,
      hospitalId: hospitalSystemApi.hospitalId,
      systemId: hospitalSystemApi.systemId,
      apiId: hospitalSystemApi.ID,
    });

    return await this.orderReviewRepository.save(orderReview);
  }
}
