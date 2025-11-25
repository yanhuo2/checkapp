import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource, In, EntityManager } from "typeorm";
import { CustomerEntity } from "../../data-sync/entities/customer.entity";
import { OrderEntity } from "../../data-sync/entities/order.entity";
import { ReviewEntity } from "../../data-sync/entities/review.entity";
import { SummaryEntity } from "../../data-sync/entities/summary.entity";
import { OrderSummaryEntity } from "../../data-sync/entities/order-summary.entity";
import { CustomerPhoneEntity } from "../../data-sync/entities/customer-phone.entity";
import { OrderReviewEntity } from "../../data-sync/entities/order-review.entity";
import { PhysicalExamRecordEntity } from "../../data-sync/entities/physical-exam-record.entity";
import { ExcelRowDto } from "../dto/excel-row.dto";
import {
  ImportResultDto,
  ConflictInfo,
  ErrorInfo,
  ImportResultData,
} from "../dto/import-result.dto";
import { ImportedCustomerSummary } from "../models/imported-customer-summary.model";

@Injectable()
export class ImportService {
  private readonly logger = new Logger(ImportService.name);

  constructor(
    @InjectRepository(CustomerEntity)
    private readonly customerRepository: Repository<CustomerEntity>,
    @InjectRepository(OrderEntity)
    private readonly orderRepository: Repository<OrderEntity>,
    @InjectRepository(ReviewEntity)
    private readonly reviewRepository: Repository<ReviewEntity>,
    @InjectRepository(SummaryEntity)
    private readonly summaryRepository: Repository<SummaryEntity>,
    @InjectRepository(OrderSummaryEntity)
    private readonly orderSummaryRepository: Repository<OrderSummaryEntity>,
    @InjectRepository(CustomerPhoneEntity)
    private readonly customerPhoneRepository: Repository<CustomerPhoneEntity>,
    @InjectRepository(OrderReviewEntity)
    private readonly orderReviewRepository: Repository<OrderReviewEntity>,
    @InjectRepository(PhysicalExamRecordEntity)
    private readonly physicalExamRecordRepository: Repository<PhysicalExamRecordEntity>,
    private readonly dataSource: DataSource
  ) {}

  /**
   * 导入Excel数据到数据库
   * @param data 要导入的数据
   * @param overwriteExisting 是否覆盖已存在的订单数据
   * @returns 导入结果
   */
  async importData(
    data: ExcelRowDto[],
    overwriteExisting: boolean = false
  ): Promise<ImportResultDto> {
    const result: ImportResultDto = {
      code: 200,
      message: "数据导入成功",
      data: {
        total: data.length,
        success: 0,
        failed: 0,
        conflicts: [],
        errors: [],
      },
    };

    this.logger.debug(
      `开始导入数据，总条数: ${data.length}, 覆盖模式: ${overwriteExisting}`
    );

    try {
      // 如果不覆盖已存在数据，先检查冲突
      if (!overwriteExisting) {
        const conflicts = await this.detectConflicts(data, overwriteExisting);

        if (conflicts.length > 0) {
          this.logger.warn(`检测到 ${conflicts.length} 个数据冲突`);
          result.code = 409; // 冲突状态码
          result.message = "数据导入冲突，请解决冲突后重试";
          result.data.conflicts = conflicts;
          return result;
        }
      } else {
        // 在覆盖模式下，先获取所有身份证号，用于后续查找已有客户
        this.logger.log("覆盖模式: 预处理身份证号，准备覆盖已有数据");
      }

      // 实际导入数据逻辑
      this.logger.log("开始导入数据到数据库");

      // 使用事务确保数据完整性
      const importedResults = await this.dataSource.transaction(
        async (manager) => {
          const importResults = [];

          // 逐条处理数据
          for (const item of data) {
            try {
              // 处理客户信息
              const customer = await this.processCustomer(
                manager,
                item,
                overwriteExisting
              );

              // 处理订单信息
              const order = await this.processOrder(
                manager,
                item,
                customer,
                overwriteExisting
              );

              // 处理体检结果
              if (order) {
                await this.processExamResults(manager, item, order);
              }

              importResults.push({
                success: true,
                data: item,
                customerId: customer?.ID,
                orderId: order?.ID,
                updated: order["updated"] || false,
              });
            } catch (error) {
              this.logger.error(
                `导入数据项失败: ${error.message}`,
                error.stack
              );
              importResults.push({
                success: false,
                data: item,
                error: error.message,
              });
            }
          }

          return importResults;
        }
      );

      // 统计导入结果
      result.data.success = importedResults.filter((r) => r.success).length;
      result.data.failed = importedResults.filter((r) => !r.success).length;
      result.data.updated = importedResults.filter(
        (r) => r.success && r.updated
      ).length;

      // 收集错误信息
      const errors = importedResults
        .filter((r) => !r.success)
        .map((r) => ({
          data: r.data,
          error: r.error,
        }));

      result.data.errors = errors;

      const customerSummaries: ImportedCustomerSummary[] = importedResults
        .filter(
          (entry) =>
            entry.success === true &&
            typeof entry.customerId === "number" &&
            !Number.isNaN(entry.customerId)
        )
        .map((entry) => ({
          customerId: entry.customerId as number,
          customerName: entry.data?.name || "",
          phone: entry.data?.phone || "",
          orderCode: entry.data?.order_code || undefined,
          orderTime: entry.data?.order_time
            ? new Date(entry.data.order_time).toISOString()
            : undefined,
          groupName:
            entry.data?.check_group_name ||
            entry.data?.groupName ||
            entry.data?.pkg_name ||
            undefined,
          updated: entry.updated || false,
        }));

      result.data.customerSummaries = customerSummaries;

      if (result.data.failed > 0) {
        result.message = `数据导入部分成功，成功: ${result.data.success}, 失败: ${result.data.failed}`;
      } else {
        result.message = `数据导入成功，共导入 ${result.data.success} 条数据`;
      }

      return result;
    } catch (error) {
      this.logger.error(`导入过程中发生错误: ${error.message}`, error.stack);
      return {
        code: 500,
        message: `导入失败: ${error.message}`,
        data: {
          total: data.length,
          success: 0,
          failed: 0,
          conflicts: [],
          errors: [
            {
              error: `导入过程中发生错误: ${error.message}`,
            },
          ],
        },
      };
    }
  }

  /**
   * 检测数据冲突
   * @param data 要检查的数据
   * @returns 冲突信息列表
   */
  async detectConflicts(
    data: ExcelRowDto[],
    overwriteExisting: boolean = false
  ): Promise<ConflictInfo[]> {
    const conflicts: ConflictInfo[] = [];

    try {
      // 检查文件内部订单号重复
      const orderMap = new Map<string, ExcelRowDto>();

      // 先检查文件内部订单号重复
      for (const item of data) {
        if (item.order_code) {
          if (orderMap.has(item.order_code)) {
            conflicts.push({
              existing: orderMap.get(item.order_code),
              new: item,
              type: "duplicate_order",
              message: `订单号 ${item.order_code} 在文件中重复`,
            });
          } else {
            orderMap.set(item.order_code, item);
          }
        }
      }

      // 如果有文件内部重复，直接返回，不再检查其他冲突
      if (conflicts.length > 0) {
        this.logger.warn(`文件内部存在 ${conflicts.length} 个订单号重复`);
        return conflicts;
      }

      // 获取所有上传数据中的订单号（不包括未填订单号的数据）
      const orderCodes = data
        .filter((item) => item.order_code)
        .map((item) => String(item.order_code).trim());

      // 查询数据库中已存在的订单
      if (orderCodes.length > 0) {
        const existingOrders = await this.orderRepository.find({
          where: { orderCode: In(orderCodes) },
        });

        // 检查订单号冲突
        for (const item of data) {
          if (item.order_code) {
            const existingOrder = existingOrders.find(
              (order) =>
                String(order.orderCode).trim() ===
                String(item.order_code).trim()
            );

            if (existingOrder) {
              // 查询该订单对应的客户信息，获取正确的身份证号
              const customer = await this.customerRepository.findOne({
                where: { ID: existingOrder.customerId },
              });

              conflicts.push({
                existing: {
                  order_code: existingOrder.orderCode,
                  customer_id: customer
                    ? customer.customerNumber
                    : "未知身份证号",
                  order_time: existingOrder.orderTime,
                },
                new: item,
                type: "existing_order",
                message: `订单号 ${item.order_code} 在数据库中已存在`,
              });
            }
          }
        }
      }

      // 获取所有身份证号，检查身份证号相关冲突（只处理非空的身份证号）
      const customerIds = data
        .map((item) => item.customer_id)
        .filter((id) => id && id.trim() !== "");

      // 查询已有客户（只有当有非空身份证号时才查询）
      let existingCustomers: CustomerEntity[] = [];
      if (customerIds.length > 0) {
        existingCustomers = await this.customerRepository.find({
          where: { customerNumber: In(customerIds) },
        });
      }

      // 构建客户ID映射
      const customerIdMap = new Map<string, CustomerEntity>();
      existingCustomers.forEach((customer) => {
        customerIdMap.set(customer.customerNumber, customer);
      });

      // 查询与身份证号关联的已有订单（只有当有非空身份证号时才查询）
      let existingOrdersByCustomerId: OrderEntity[] = [];
      if (customerIds.length > 0) {
        existingOrdersByCustomerId = await this.orderRepository
          .createQueryBuilder("order")
          .innerJoin("Customer", "customer", "order.Customer_ID = customer.ID")
          .where("customer.Customer_Number IN (:...customerIds)", { customerIds })
          .getMany();
      }

      // 整理出按身份证号分组的订单
      const ordersByCustomerId = new Map<string, OrderEntity[]>();

      // 为每个客户找到对应的订单
      for (const customer of existingCustomers) {
        const customerOrders = existingOrdersByCustomerId.filter(
          (order) => order.customerId === customer.ID
        );

        if (customerOrders.length > 0) {
          ordersByCustomerId.set(customer.customerNumber, customerOrders);
        }
      }

      // 检查身份证号相关冲突和姓名+电话重复冲突
      const processedCustomerIds = new Set<string>();
      const processedNamePhoneKeys = new Set<string>();

      for (const item of data) {
        // 如果已经标记为订单号冲突，跳过其他检查
        if (
          conflicts.some(
            (conflict) =>
              conflict.new.customer_id === item.customer_id &&
              conflict.new.order_code === item.order_code
          )
        ) {
          continue;
        }

        // 批次内相同身份证号的处理（只处理非空的身份证号）
        if (item.customer_id && item.customer_id.trim() !== "") {
          if (processedCustomerIds.has(item.customer_id)) {
            // 同一批次中的重复身份证号
            const firstItemWithSameId = data.find(
              (batchItem) => batchItem.customer_id === item.customer_id
            );

            conflicts.push({
              existing: {
                order_code: firstItemWithSameId.order_code || "HM[自动生成]",
                customer_id: firstItemWithSameId.customer_id,
                order_time: new Date(),
              },
              new: item,
              type: "duplicate_customer_in_batch",
              message: `身份证号 ${item.customer_id} 在本批次数据中重复，只有第一条记录会被处理`,
            });

            continue;
          }

          // 记录已处理的身份证号
          processedCustomerIds.add(item.customer_id);

          // 检查身份证号相同且有HM开头订单的情况
          const customerOrders = ordersByCustomerId.get(item.customer_id);
          if (customerOrders && customerOrders.length > 0) {
            // 检查是否有HM开头的订单
            const hmOrders = customerOrders.filter(
              (order) => order.orderCode && order.orderCode.startsWith("HM")
            );

            if (
              hmOrders.length > 0 &&
              (!item.order_code ||
                (item.order_code &&
                  typeof item.order_code === "string" &&
                  item.order_code.startsWith("HM")))
            ) {
              const hmOrder = hmOrders[0];

              conflicts.push({
                existing: {
                  order_code: hmOrder.orderCode,
                  customer_id: item.customer_id,
                  order_time: hmOrder.orderTime,
                },
                new: item,
                type: "existing_customer_with_hm_order",
                message: `身份证号 ${item.customer_id} 在数据库中已存在且具有HM开头的订单号 ${hmOrder.orderCode}`,
              });
            }
          }
        }

        // 检查数据库中是否存在相同姓名+电话的客户
        if (item.name && item.phone) {
          const namePhoneKey = `${item.name.trim()}_${item.phone.trim()}`;

          // 检查批次内重复
          if (processedNamePhoneKeys.has(namePhoneKey)) {
            const firstItemWithSameNamePhone = data.find(
              (batchItem) =>
                batchItem.name === item.name && batchItem.phone === item.phone
            );

            conflicts.push({
              existing: {
                order_code:
                  firstItemWithSameNamePhone.order_code || "HM[自动生成]",
                customer_id: firstItemWithSameNamePhone.customer_id,
                order_time: new Date(),
              },
              new: item,
              type: "duplicate_customer_by_name_phone",
              message: `姓名"${item.name}"和电话号码"${item.phone}"的组合在本批次数据中重复，只有第一条记录会被处理`,
            });

            continue;
          }

          // 检查数据库中是否存在相同姓名+电话的客户
          const existingCustomerByNamePhone =
            await this.findCustomerByNameAndPhone(
              this.dataSource.manager,
              item.name,
              item.phone
            );

          if (existingCustomerByNamePhone) {
            // 检查身份证号是否匹配
            if (
              existingCustomerByNamePhone.customerNumber !== item.customer_id
            ) {
              // 身份证号不匹配
              if (!overwriteExisting) {
                // 只有在非覆盖模式下才报告为冲突
                conflicts.push({
                  existing: {
                    order_code: "N/A",
                    customer_id: existingCustomerByNamePhone.customerNumber,
                    order_time: new Date(),
                  },
                  new: item,
                  type: "conflicting_customer_data",
                  message:
                    `姓名"${item.name}"和电话"${item.phone}"的组合在数据库中已存在，但身份证号不匹配。` +
                    `数据库中的身份证号: ${existingCustomerByNamePhone.customerNumber}，` +
                    `导入数据中的身份证号: ${item.customer_id}`,
                });
              }
              // 在覆盖模式下，跳过这个冲突检查，允许后续处理
            } else {
              // 身份证号匹配，检查该客户是否有订单
              const existingOrders = await this.orderRepository.find({
                where: { customerId: existingCustomerByNamePhone.ID },
              });

              if (existingOrders.length > 0) {
                const existingOrder = existingOrders[0];
                conflicts.push({
                  existing: {
                    order_code: existingOrder.orderCode,
                    customer_id: existingCustomerByNamePhone.customerNumber,
                    order_time: existingOrder.orderTime,
                  },
                  new: item,
                  type: "duplicate_customer_by_name_phone",
                  message: `姓名"${item.name}"和电话号码"${item.phone}"的组合在数据库中已存在`,
                });
              }
            }
          }

          processedNamePhoneKeys.add(namePhoneKey);
        }

        // 标记该身份证号已处理过一条记录
        processedCustomerIds.add(item.customer_id);
      }

      return conflicts;
    } catch (error) {
      this.logger.error(
        `检测冲突过程中发生错误: ${error.message}`,
        error.stack
      );
      return [];
    }
  }

  /**
   * 处理客户数据
   * @param manager 事务管理器
   * @param data 导入的数据行
   * @returns 客户实体
   */
  private async processCustomer(
    manager: EntityManager,
    data: ExcelRowDto,
    overwriteExisting: boolean = false
  ): Promise<CustomerEntity> {
    // 首先根据身份证号查找客户（只有当身份证号不为空时）
    let customer: CustomerEntity = null;
    if (data.customer_id && data.customer_id.trim() !== "") {
      customer = await manager.findOne(CustomerEntity, {
        where: { customerNumber: data.customer_id },
      });
    }

    // 如果根据身份证号没找到，且提供了姓名和电话，则根据姓名+电话查找
    if (!customer && data.name && data.phone) {
      const existingCustomerByNamePhone = await this.findCustomerByNameAndPhone(
        manager,
        data.name,
        data.phone
      );

      if (existingCustomerByNamePhone) {
        // 检查身份证号是否匹配（只有当导入数据中有身份证号时才检查）
        if (
          !data.customer_id ||
          data.customer_id.trim() === "" ||
          existingCustomerByNamePhone.customerNumber === data.customer_id
        ) {
          // 身份证号匹配或导入数据中没有身份证号，使用现有客户
          customer = existingCustomerByNamePhone;
          this.logger.log(
            `根据姓名+电话找到已存在客户: ${customer.name} (${customer.customerNumber || "无身份证号"})`
          );
        } else {
          // 身份证号不匹配
          if (overwriteExisting) {
            // 如果用户选择覆盖，则更新现有客户的身份证号
            this.logger.warn(
              `覆盖模式：更新客户身份证号从 ${existingCustomerByNamePhone.customerNumber} 到 ${data.customer_id}`
            );
            customer = existingCustomerByNamePhone;
          } else {
            // 如果不允许覆盖，抛出异常
            throw new Error(
              `数据冲突：姓名"${data.name}"和电话"${data.phone}"的组合在数据库中已存在，但身份证号不匹配。` +
                `数据库中的身份证号: ${existingCustomerByNamePhone.customerNumber}，` +
                `导入数据中的身份证号: ${data.customer_id}`
            );
          }
        }
      }
    }

    // 如果客户不存在，创建新客户
    if (!customer) {
      customer = new CustomerEntity();
      // 只有当身份证号不为空时才设置
      if (data.customer_id && data.customer_id.trim() !== "") {
        customer.customerNumber = data.customer_id;
        this.logger.log(`创建新客户: ${data.customer_id}`);
      } else {
        // 生成一个基于姓名+电话+时间戳的唯一标识符
        // 使用简单的哈希算法生成唯一标识符
        const namePhoneKey = `${data.name || ""}_${data.phone || ""}_${Date.now()}`;
        const hash = this.simpleHash(namePhoneKey);
        customer.customerNumber = `NO_ID_${hash}`;
        this.logger.log(`创建新客户（无身份证号）: ${customer.customerNumber}`);
      }
    } else {
      this.logger.log(`更新已有客户: ${customer.customerNumber || "无身份证号"}`);
    }

    // 更新客户信息
    customer.name = data.name;
    // 在覆盖模式下，更新身份证号（只有当新身份证号不为空时）
    if (overwriteExisting || !customer.customerNumber || customer.customerNumber.startsWith("NO_ID_")) {
      if (data.customer_id && data.customer_id.trim() !== "") {
        customer.customerNumber = data.customer_id;
      }
    }
    // 设置性别，如果为空则设置为空字符串（数据库要求不能为null）
    customer.gender = data.gender && data.gender.trim() !== "" ? data.gender : "";
    customer.remark = data.remark || "";
    if (data.birthday) {
      customer.birthday = new Date(data.birthday);
    }

    // 保存客户信息
    customer = await manager.save(CustomerEntity, customer);

    // 处理电话号码
    if (data.phone) {
      // 查找是否已存在该电话
      let phone = await manager.findOne(CustomerPhoneEntity, {
        where: {
          customerId: customer.ID,
          phone: data.phone,
        },
      });

      // 如果电话不存在，创建新电话
      if (!phone) {
        phone = new CustomerPhoneEntity();
        phone.customerId = customer.ID;
        phone.phone = data.phone;

        await manager.save(CustomerPhoneEntity, phone);
      }
    }

    return customer;
  }

  /**
   * 处理订单数据
   * @param manager 事务管理器
   * @param data 导入的数据行
   * @param customer 客户实体
   * @param overwriteExisting 是否覆盖已存在的订单
   * @returns 订单实体
   */
  private async processOrder(
    manager: EntityManager,
    data: ExcelRowDto,
    customer: CustomerEntity,
    overwriteExisting: boolean
  ): Promise<OrderEntity> {
    let order: OrderEntity = null;
    let updated = false;

    // 如果有订单号，先根据订单号查找是否已存在该订单
    if (data.order_code) {
      order = await manager.findOne(OrderEntity, {
        where: { orderCode: data.order_code },
      });
    }

    // 如果没有找到订单，但是选择了覆盖模式，则根据客户ID查找最新的订单
    if (!order && overwriteExisting) {
      // 查找该客户最新的订单
      const existingOrders = await manager.find(OrderEntity, {
        where: { customerId: customer.ID },
        order: { orderTime: "DESC" },
        take: 1,
      });

      if (existingOrders && existingOrders.length > 0) {
        order = existingOrders[0];
        updated = true;
        this.logger.log(
          `找到客户 ${customer.customerNumber} 的现有订单 ${order.orderCode}，将进行覆盖`
        );
      }
    }

    // 如果订单存在且不允许覆盖，则抛出异常
    if (order && !overwriteExisting) {
      throw new Error(`订单号 ${data.order_code} 已存在且不允许覆盖`);
    }

    // 如果订单不存在，创建新订单
    if (!order) {
      order = new OrderEntity();

      // 如果没有提供订单号，生成一个以HM开头的唯一订单号
      if (!data.order_code) {
        const dateStr = new Date()
          .toISOString()
          .replace(/[-:]/g, "")
          .slice(0, 8);
        const randomStr = Math.floor(Math.random() * 10000)
          .toString()
          .padStart(4, "0");
        order.orderCode = `HM${dateStr}${randomStr}`;
      } else {
        order.orderCode = data.order_code;
      }
    } else {
      updated = true;
    }

    // 更新订单信息
    order.customerId = customer.ID;
    order.orderTime = data.order_time ? new Date(data.order_time) : new Date();
    order.orderType = data.order_type || "体检";
    order.checkGroupId = data.check_group_id;
    order.checkGroupName = data.check_group_name;

    // 添加套餐ID和套餐名称字段
    order.pkgId = data.pkg_id;
    order.pkgName = data.pkg_name;

    // 设置 api_id、hospital_id 和 system_id 字段，对应"Excel数据导入"记录
    order.apiId = 1; // Excel数据导入的ID
    order.hospitalId = 1; // Excel数据导入的hospital_id
    order.systemId = 5; // Excel数据导入的system_id

    // 保存订单信息
    order = await manager.save(OrderEntity, order);

    // 标记是否是更新操作
    if (updated) {
      order["updated"] = true;
    }

    return order;
  }

  /**
   * 处理体检结果数据
   * @param manager 事务管理器
   * @param data 导入的数据行
   * @param order 订单实体
   */
  private async processExamResults(
    manager: EntityManager,
    data: ExcelRowDto,
    order: OrderEntity
  ): Promise<void> {
    // 如果是更新操作，先删除旧的关联数据
    if (order["updated"]) {
      this.logger.log(`删除订单 ${order.orderCode} 的旧体检结果和总结数据`);

      // 删除旧的订单-总结关联
      await manager.delete(OrderSummaryEntity, { orderId: order.ID });

      // 删除旧的订单-体检记录关联
      await manager.delete(OrderReviewEntity, { orderId: order.ID });

      // 删除旧的体检记录
      await manager.delete(PhysicalExamRecordEntity, { orderId: order.ID });
    }

    // 处理体检基本指标
    if (
      data.height ||
      data.weight ||
      data.waist ||
      data.hip ||
      data.bust ||
      data.systolic_pressure ||
      data.diastolic_pressure
    ) {
      // 创建新的体检记录
      const review = new ReviewEntity();
      // 设置 api_id、hospital_id 和 system_id 字段
      review.apiId = 1; // Excel数据导入的ID
      review.hospitalId = 1; // Excel数据导入的hospital_id
      review.systemId = 5; // Excel数据导入的system_id

      // 保存体检记录
      const savedReview = await manager.save(ReviewEntity, review);

      // 创建关联
      const orderReview = new OrderReviewEntity();
      orderReview.orderId = order.ID;
      orderReview.reviewId = savedReview.ID;
      // 设置 api_id、hospital_id 和 system_id 字段
      orderReview.apiId = 1; // Excel数据导入的ID
      orderReview.hospitalId = 1; // Excel数据导入的hospital_id
      orderReview.systemId = 5; // Excel数据导入的system_id

      await manager.save(OrderReviewEntity, orderReview);

      // 创建 PhysicalExamRecord 记录
      const physicalExam = new PhysicalExamRecordEntity();
      physicalExam.userId = order.customerId;
      physicalExam.orderId = order.ID;
      physicalExam.exam_date = new Date();

      // 设置体检数据 - 确保正确处理类型转换
      if (data.height) physicalExam.height = Number(data.height);
      if (data.weight) physicalExam.weight = Number(data.weight);
      if (data.bust) physicalExam.bust = Number(data.bust);
      if (data.waist) physicalExam.waist = Number(data.waist);
      if (data.hip) physicalExam.hip = Number(data.hip);
      if (data.systolic_pressure)
        physicalExam.systolic_pressure = Number(data.systolic_pressure);
      if (data.diastolic_pressure)
        physicalExam.diastolic_pressure = Number(data.diastolic_pressure);

      // 计算 BMI
      if (data.height && data.weight) {
        const heightInMeters = Number(data.height) / 100;
        const weightInKg = Number(data.weight);
        physicalExam.bmi = Number(
          (weightInKg / (heightInMeters * heightInMeters)).toFixed(1)
        );
      }

      physicalExam.create_time = new Date();
      physicalExam.update_time = new Date();

      // 保存体检记录
      await manager.save(PhysicalExamRecordEntity, physicalExam);
    }

    // 处理诊断结果和建议
    if (
      data.diagnosis_name ||
      data.diagnosis_code ||
      data.summary_advise ||
      data.consult_advise
    ) {
      // 创建新的总结记录
      const summary = new SummaryEntity();

      // 更新诊断和建议
      if (data.diagnosis_name) summary.diagnosisName = data.diagnosis_name;
      if (data.diagnosis_code) summary.diagnosisCode = data.diagnosis_code;
      if (data.summary_advise) summary.summaryAdvise = data.summary_advise;
      if (data.consult_advise) summary.consultAdvise = data.consult_advise;

      // 设置 api_id、hospital_id 和 system_id 字段
      summary.apiId = 1; // Excel数据导入的ID
      summary.hospitalId = 1; // Excel数据导入的hospital_id
      summary.systemId = 5; // Excel数据导入的system_id

      // 保存总结记录
      const savedSummary = await manager.save(SummaryEntity, summary);

      // 处理订单-总结关联
      const orderSummary = new OrderSummaryEntity();
      orderSummary.orderId = order.ID;
      orderSummary.summaryId = savedSummary.ID;
      // 设置 api_id、hospital_id 和 system_id 字段
      orderSummary.apiId = 1; // Excel数据导入的ID
      orderSummary.hospitalId = 1; // Excel数据导入的hospital_id
      orderSummary.systemId = 5; // Excel数据导入的system_id

      await manager.save(OrderSummaryEntity, orderSummary);
    }
  }

  /**
   * 根据姓名和电话号码查找客户
   * @param manager 事务管理器
   * @param name 客户姓名
   * @param phone 电话号码
   * @returns 客户实体或null
   */
  private async findCustomerByNameAndPhone(
    manager: EntityManager,
    name: string,
    phone: string
  ): Promise<CustomerEntity | null> {
    try {
      // 使用JOIN查询一次性获取匹配的客户
      const result = await manager
        .createQueryBuilder(CustomerEntity, "customer")
        .innerJoin(
          CustomerPhoneEntity,
          "phone",
          "phone.customerId = customer.ID"
        )
        .where("customer.name = :name", { name: name.trim() })
        .andWhere("phone.phone = :phone", { phone: phone.trim() })
        .getOne();

      return result;
    } catch (error) {
      this.logger.error(
        `根据姓名+电话查找客户失败: ${error.message}`,
        error.stack
      );
      return null;
    }
  }

  /**
   * 测试数据库重复检测功能
   * @param manager 事务管理器
   * @param name 客户姓名
   * @param phone 电话号码
   * @returns 测试结果
   */
  async testDuplicateDetection(
    manager: EntityManager,
    name: string,
    phone: string
  ): Promise<{
    found: boolean;
    customer: CustomerEntity | null;
    message: string;
  }> {
    try {
      const customer = await this.findCustomerByNameAndPhone(
        manager,
        name,
        phone
      );

      if (customer) {
        return {
          found: true,
          customer,
          message: `找到重复客户: ${customer.name} (ID: ${customer.ID}, 客户编号: ${customer.customerNumber})`,
        };
      } else {
        return {
          found: false,
          customer: null,
          message: `未找到重复客户: ${name} + ${phone}`,
        };
      }
    } catch (error) {
      this.logger.error(`测试重复检测失败: ${error.message}`, error.stack);
      return {
        found: false,
        customer: null,
        message: `测试失败: ${error.message}`,
      };
    }
  }

  /**
   * 简单的哈希函数，用于生成唯一标识符
   * @param str 输入字符串
   * @returns 哈希值
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    // 返回正数并转换为36进制字符串
    return Math.abs(hash).toString(36).toUpperCase().padStart(8, '0');
  }
}
