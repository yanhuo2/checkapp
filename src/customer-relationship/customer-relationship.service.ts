import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource } from "typeorm";
import { CustomerRelationship } from "./entities/customer-relationship.entity";
import { RelationshipOperationLog } from "./entities/relationship-operation-log.entity";
import { RelationshipTypeService } from "./relationship-type.service";
import { CustomerService } from "../customer/customer.service";
import { UserService } from "../user/user.service";
import { CreateCustomerRelationshipDto } from "./dto/create-customer-relationship.dto";
import { UpdateCustomerRelationshipDto } from "./dto/update-customer-relationship.dto";
import { QueryCustomerRelationshipDto } from "./dto/query-customer-relationship.dto";

/**
 * 客户关系服务
 * 负责处理客户关系的核心业务逻辑
 */
@Injectable()
export class CustomerRelationshipService {
  private readonly logger = new Logger(CustomerRelationshipService.name);

  constructor(
    @InjectRepository(CustomerRelationship)
    private customerRelationshipRepository: Repository<CustomerRelationship>,
    @InjectRepository(RelationshipOperationLog)
    private operationLogRepository: Repository<RelationshipOperationLog>,
    private relationshipTypeService: RelationshipTypeService,
    private customerService: CustomerService,
    private userService: UserService,
    private dataSource: DataSource
  ) {}

  /**
   * 创建客户关系
   * 包含关系传递性处理和反向关系自动创建
   */
  async create(
    createDto: CreateCustomerRelationshipDto,
    operatorInfo: { id: number; name: string; role: string; ip?: string }
  ): Promise<CustomerRelationship> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. 验证数据
      await this.validateRelationshipData(createDto);

      // 2. 获取关系类型信息
      const relationshipType = await this.relationshipTypeService.findById(
        createDto.relationshipTypeId
      );
      if (!relationshipType) {
        throw new BadRequestException("关系类型不存在");
      }

      // 3. 创建正向关系
      const relationship = this.customerRelationshipRepository.create({
        customerId: createDto.customerId,
        relatedCustomerId: createDto.relatedCustomerId,
        relationshipTypeId: createDto.relationshipTypeId,
        isPrimary: createDto.isPrimary ? 1 : 0,
        notes: createDto.notes,
        emergencyContact: createDto.emergencyContact ? 1 : 0,
        contactPriority: createDto.contactPriority || 99,
        remarks: createDto.remarks,
        createdBy: operatorInfo.id,
        status: "active",
      });

      const savedRelationship = await queryRunner.manager.save(relationship);

      // 4. 获取相关客户信息用于日志记录
      const relatedCustomer = await this.customerService.findOne(
        createDto.relatedCustomerId
      );
      const logData = {
        ...savedRelationship,
        relatedCustomerName: relatedCustomer?.name || "未知客户",
      };

      // 5. 记录操作日志
      await this.createOperationLog(
        savedRelationship.id,
        "create",
        operatorInfo,
        null,
        logData,
        createDto.operationReason || "创建客户关系",
        queryRunner
      );

      // 5. 处理反向关系（如果需要）
      // 对于非对称关系（父母子女等）和对称关系（配偶）都需要创建反向关系
      await this.createReverseRelationship(
        savedRelationship,
        relationshipType,
        operatorInfo,
        queryRunner
      );

      await queryRunner.commitTransaction();

      this.logger.log(
        `创建客户关系成功: ${createDto.customerId} -> ${createDto.relatedCustomerId}`
      );

      return this.findById(savedRelationship.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error("创建客户关系失败", error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 更新客户关系（采用删除+重新创建的策略）
   */
  async update(
    id: number,
    updateDto: UpdateCustomerRelationshipDto,
    operatorInfo: { id: number; name: string; role: string; ip?: string }
  ): Promise<CustomerRelationship> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. 获取现有关系数据
      const existingRelationship = await this.findById(id);
      if (!existingRelationship) {
        throw new NotFoundException("客户关系不存在");
      }

      this.logger.debug(
        `开始更新关系: ID=${id}, 旧关系类型=${existingRelationship.relationshipTypeId}, 新关系类型=${updateDto.relationshipTypeId}`
      );

      // 2. 获取相关客户信息并保存旧数据用于日志记录
      const relatedCustomer = await this.customerService.findOne(
        existingRelationship.relatedCustomerId
      );
      const oldData = {
        ...existingRelationship,
        relatedCustomerName: relatedCustomer?.name || "未知客户",
      };

      // 3. 删除现有的双向关系
      await this.deleteRelationshipAndReverse(
        existingRelationship,
        queryRunner,
        operatorInfo
      );

      // 4. 构建新的创建DTO，合并更新的字段
      const createDto = {
        customerId: existingRelationship.customerId,
        relatedCustomerId: existingRelationship.relatedCustomerId,
        relationshipTypeId:
          updateDto.relationshipTypeId !== undefined
            ? updateDto.relationshipTypeId
            : existingRelationship.relationshipTypeId,
        isPrimary:
          updateDto.isPrimary !== undefined
            ? updateDto.isPrimary
            : existingRelationship.isPrimary === 1,
        emergencyContact:
          updateDto.emergencyContact !== undefined
            ? updateDto.emergencyContact
            : existingRelationship.emergencyContact === 1,
        contactPriority:
          updateDto.contactPriority !== undefined
            ? updateDto.contactPriority
            : existingRelationship.contactPriority,
        notes:
          updateDto.notes !== undefined
            ? updateDto.notes
            : existingRelationship.notes,
        remarks:
          updateDto.remarks !== undefined
            ? updateDto.remarks
            : existingRelationship.remarks,
        operationReason: updateDto.operationReason || "更新客户关系",
      };

      // 5. 使用创建流程重新创建关系（包含完整的验证和反向关系处理）
      const newRelationship = await this.createRelationshipInternal(
        createDto,
        operatorInfo,
        queryRunner
      );

      // 6. 为新关系添加客户信息并记录更新操作日志
      const newLogData = {
        ...newRelationship,
        relatedCustomerName: relatedCustomer?.name || "未知客户",
      };

      await this.createOperationLog(
        newRelationship.id,
        "update",
        operatorInfo,
        oldData,
        newLogData,
        updateDto.operationReason || "更新客户关系（删除重建）",
        queryRunner
      );

      await queryRunner.commitTransaction();

      this.logger.log(
        `更新客户关系成功: 旧ID=${id}, 新ID=${newRelationship.id}`
      );
      return newRelationship;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`更新客户关系失败: ID ${id}`, error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 删除客户关系
   */
  async remove(
    id: number,
    operatorInfo: { id: number; name: string; role: string; ip?: string },
    operationReason?: string
  ): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.debug(
        `开始删除客户关系: ID=${id}, 操作人=${operatorInfo.name}`
      );

      const relationship = await this.findById(id);
      if (!relationship) {
        throw new NotFoundException("客户关系不存在");
      }

      this.logger.debug(
        `找到待删除关系: ${relationship.customerId} -> ${relationship.relatedCustomerId}`
      );

      // 获取相关客户信息并记录删除前的数据
      const relatedCustomer = await this.customerService.findOne(
        relationship.relatedCustomerId
      );
      const oldData = {
        ...relationship,
        relatedCustomerName: relatedCustomer?.name || "未知客户",
      };

      this.logger.debug(
        `准备记录删除操作日志: 客户=${oldData.relatedCustomerName}`
      );

      // 记录操作日志
      await this.createOperationLog(
        id,
        "delete",
        operatorInfo,
        oldData,
        null,
        operationReason || "删除客户关系",
        queryRunner
      );

      this.logger.debug(`删除操作日志记录完成`);

      // 删除关系记录
      await queryRunner.manager.delete(CustomerRelationship, id);

      // 删除对应的反向关系记录（如果存在）
      await this.removeReverseRelationship(relationship, queryRunner);

      await queryRunner.commitTransaction();

      this.logger.log(`删除客户关系成功: ID ${id}`);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error(`删除客户关系失败: ID ${id}`, error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 根据ID查找客户关系
   */
  async findById(id: number): Promise<CustomerRelationship> {
    try {
      // 优化：不加载关联关系，避免重复列名错误
      // 如果需要客户或关系类型信息，由调用方单独查询
      return await this.customerRelationshipRepository.findOne({
        where: { id },
      });
    } catch (error) {
      this.logger.error(`查找客户关系失败: ID ${id}`, error);
      throw error;
    }
  }

  /**
   * 查询客户关系列表
   */
  async findMany(queryDto: QueryCustomerRelationshipDto): Promise<{
    data: CustomerRelationship[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    try {
      const queryBuilder = this.customerRelationshipRepository
        .createQueryBuilder("cr")
        .leftJoinAndSelect("cr.customer", "customer")
        .leftJoinAndSelect("cr.relatedCustomer", "relatedCustomer")
        .leftJoinAndSelect("cr.relationshipType", "rt");

      // 添加查询条件
      if (queryDto.customerId) {
        queryBuilder.andWhere("cr.customerId = :customerId", {
          customerId: queryDto.customerId,
        });
      }

      if (queryDto.relatedCustomerId) {
        queryBuilder.andWhere("cr.relatedCustomerId = :relatedCustomerId", {
          relatedCustomerId: queryDto.relatedCustomerId,
        });
      }

      if (queryDto.relationshipTypeId) {
        queryBuilder.andWhere("cr.relationshipTypeId = :relationshipTypeId", {
          relationshipTypeId: queryDto.relationshipTypeId,
        });
      }

      if (queryDto.status) {
        queryBuilder.andWhere("cr.status = :status", {
          status: queryDto.status,
        });
      }

      if (queryDto.isPrimary !== undefined) {
        queryBuilder.andWhere("cr.isPrimary = :isPrimary", {
          isPrimary: queryDto.isPrimary ? 1 : 0,
        });
      }

      if (queryDto.emergencyContact !== undefined) {
        queryBuilder.andWhere("cr.emergencyContact = :emergencyContact", {
          emergencyContact: queryDto.emergencyContact ? 1 : 0,
        });
      }

      if (queryDto.relationshipCode) {
        queryBuilder.andWhere("rt.code = :relationshipCode", {
          relationshipCode: queryDto.relationshipCode,
        });
      }

      // 排序
      const orderField = `cr.${queryDto.orderBy}`;
      queryBuilder.orderBy(orderField, queryDto.orderDirection);

      // 分页
      const offset = (queryDto.page - 1) * queryDto.pageSize;
      queryBuilder.skip(offset).take(queryDto.pageSize);

      const [data, total] = await queryBuilder.getManyAndCount();

      return {
        data,
        total,
        page: queryDto.page,
        pageSize: queryDto.pageSize,
      };
    } catch (error) {
      this.logger.error("查询客户关系列表失败", error);
      throw error;
    }
  }

  /**
   * 获取客户的所有关系（去重显示，避免双向关系重复）
   */
  async findCustomerRelationships(customerId: number): Promise<any[]> {
    try {
      // 查询该客户相关的所有关系记录
      const allRelationships = await this.customerRelationshipRepository
        .createQueryBuilder("cr")
        .leftJoinAndSelect("cr.customer", "customer")
        .leftJoinAndSelect("cr.relatedCustomer", "relatedCustomer")
        .leftJoinAndSelect("cr.relationshipType", "rt")
        .where(
          "cr.customerId = :customerId OR cr.relatedCustomerId = :customerId",
          {
            customerId,
          }
        )
        .andWhere("cr.status = :status", { status: "active" })
        .orderBy("rt.sortOrder", "ASC")
        .addOrderBy("cr.isPrimary", "DESC")
        .addOrderBy("cr.contactPriority", "ASC")
        .getMany();

      // 去重处理：对于每个关系对，只保留一条记录，并调整显示逻辑
      const uniqueRelationships = new Map();

      for (const relationship of allRelationships) {
        const { customer, relatedCustomer, relationshipType } = relationship;

        // 生成唯一键：对于同一对客户，只保留一条关系记录
        const id1 = Math.min(customer.ID, relatedCustomer.ID);
        const id2 = Math.max(customer.ID, relatedCustomer.ID);

        // 简化唯一键：只使用客户对，不考虑关系类型
        // 这样可以确保同一对客户只显示一条关系记录
        const uniqueKey = `${id1}-${id2}`;

        // 检查是否已有该客户对的关系记录
        const existingEntry = uniqueRelationships.get(uniqueKey);

        if (
          !existingEntry ||
          new Date(relationship.updateTime) >
            new Date(existingEntry.originalRelationship.updateTime)
        ) {
          // 首次遇到该客户对，或者当前记录更新时间更晚，则使用当前记录
          const isCustomerAsInitiator = relationship.customerId === customerId;

          // 保存原始性别信息用于关系类型转换
          const queryCustomerGender = isCustomerAsInitiator
            ? customer.gender
            : relatedCustomer.gender;
          const relatedCustomerGender = isCustomerAsInitiator
            ? relatedCustomer.gender
            : customer.gender;

          // 添加调试日志
          this.logger.debug(`关系调试信息:
            查询客户ID: ${customerId}
            关系发起方: ${customer.name}(${customer.gender}) ID:${customer.ID}
            关系接收方: ${relatedCustomer.name}(${relatedCustomer.gender}) ID:${relatedCustomer.ID}
            关系类型: ${relationshipType.name}(${relationshipType.id})
            是否为发起方: ${isCustomerAsInitiator}
            查询客户性别: ${queryCustomerGender}
            关联客户性别: ${relatedCustomerGender}
          `);

          // 获取关联客户的手机号（取第一个手机号）
          const relatedCustomerObj = isCustomerAsInitiator
            ? relatedCustomer
            : customer;
          let relatedCustomerPhone = null;

          try {
            // 使用原始SQL查询获取手机号
            const phoneResult = await this.customerRelationshipRepository.query(
              "SELECT Phone FROM Customer_Phone WHERE Customer_ID = ? LIMIT 1",
              [relatedCustomerObj.ID]
            );
            relatedCustomerPhone =
              phoneResult.length > 0 ? phoneResult[0].Phone : null;
          } catch (error) {
            this.logger.warn(
              `获取客户 ${relatedCustomerObj.ID} 的手机号失败:`,
              error.message
            );
          }

          // 构造返回的关系对象
          const relationshipData = {
            ...relationship,
            // 确保customer字段始终是查询的客户
            customer: isCustomerAsInitiator ? customer : relatedCustomer,
            // relatedCustomer字段始终是关系的另一方，并添加手机号和身份证号
            relatedCustomer: {
              ...relatedCustomerObj,
              customerNumber: relatedCustomerObj.customerNumber, // 身份证号
              phone: relatedCustomerPhone, // 从Customer_Phone表获取的手机号
            },
            // 根据查看者视角调整关系类型显示
            relationshipType:
              await this.getRelationshipTypeFromViewerPerspective(
                relationshipType,
                isCustomerAsInitiator,
                queryCustomerGender,
                relatedCustomerGender
              ),
            // 标记是否为原始记录
            isOriginalDirection: isCustomerAsInitiator,
            // 保存原始关系数据用于时间比较
            originalRelationship: relationship,
          };

          uniqueRelationships.set(uniqueKey, relationshipData);
        }
      }

      const result = Array.from(uniqueRelationships.values());
      this.logger.debug(
        `最终返回的关系数据: ${JSON.stringify(
          result.map((r) => ({
            name: r.relatedCustomer.name,
            relationship: r.relationshipType.name,
            relationshipId: r.relationshipType.id,
          })),
          null,
          2
        )}`
      );

      return result;
    } catch (error) {
      this.logger.error(`获取客户关系失败: 客户ID ${customerId}`, error);
      throw error;
    }
  }

  /**
   * 获取客户作为发起方的关系（仅显示该客户主动建立的关系）
   */
  async findCustomerInitiatedRelationships(
    customerId: number
  ): Promise<CustomerRelationship[]> {
    try {
      return await this.customerRelationshipRepository
        .createQueryBuilder("cr")
        .leftJoinAndSelect("cr.customer", "customer")
        .leftJoinAndSelect("cr.relatedCustomer", "relatedCustomer")
        .leftJoinAndSelect("cr.relationshipType", "rt")
        .where("cr.customerId = :customerId", { customerId })
        .andWhere("cr.status = :status", { status: "active" })
        .orderBy("rt.sortOrder", "ASC")
        .addOrderBy("cr.isPrimary", "DESC")
        .addOrderBy("cr.contactPriority", "ASC")
        .getMany();
    } catch (error) {
      this.logger.error(`获取客户发起关系失败: 客户ID ${customerId}`, error);
      throw error;
    }
  }

  /**
   * 从查询客户的角度获取关系类型
   *
   * 核心逻辑：将数据库存储的关系类型转换为用户理解的关系类型
   * 数据库存储：当前客户 是 关联客户 的 XXX
   * 用户理解：关联客户 - YYY（表示关联客户是当前客户的YYY）
   *
   * 例如：数据库存储"熊志文 是 张雯雯 的 父亲"，用户理解"张雯雯 - 女儿"
   */
  private async getRelationshipTypeFromPerspective(
    originalType: any,
    isCustomerAsInitiator: boolean,
    customerGender: string,
    relatedCustomerGender: string
  ): Promise<any> {
    // 对于对称关系，直接返回原始类型
    if (originalType.isSymmetric) {
      return originalType;
    }

    // 核心逻辑：将数据库存储的关系类型转换为用户理解的关系类型
    // 数据库存储：当前客户 是 关联客户 的 XXX
    // 用户理解：关联客户 - YYY（表示关联客户是当前客户的YYY）

    const relationshipMapping = {
      // 数据库存储"父亲" -> 用户理解为对方是"儿子/女儿"
      1: customerGender === "男" ? 3 : 4, // 父亲 -> 儿子(男)/女儿(女) - 根据当前客户性别
      // 数据库存储"母亲" -> 用户理解为对方是"儿子/女儿"
      2: customerGender === "男" ? 3 : 4, // 母亲 -> 儿子(男)/女儿(女) - 根据当前客户性别
      // 数据库存储"儿子" -> 用户理解为对方是"父亲/母亲"
      3: customerGender === "男" ? 1 : 2, // 儿子 -> 父亲(男)/母亲(女) - 根据当前客户性别
      // 数据库存储"女儿" -> 用户理解为对方是"父亲/母亲"
      4: customerGender === "男" ? 1 : 2, // 女儿 -> 父亲(男)/母亲(女) - 根据当前客户性别
    };

    const newTypeId = relationshipMapping[originalType.id];

    if (newTypeId) {
      const newType = await this.relationshipTypeService.findById(newTypeId);
      return newType || originalType;
    }

    return originalType;
  }

  /**
   * 根据查看者视角获取正确的关系类型显示
   * @param originalType 原始关系类型
   * @param isCustomerAsInitiator 当前查询的客户是否为关系的发起方
   * @param customerGender 查询客户的性别
   * @param relatedCustomerGender 关联客户的性别
   */
  private async getRelationshipTypeFromViewerPerspective(
    originalType: any,
    isCustomerAsInitiator: boolean,
    customerGender: string,
    relatedCustomerGender: string
  ): Promise<any> {
    // 对于对称关系（如配偶、其他），直接返回原始类型
    if (
      originalType.isSymmetric ||
      originalType.code === "spouse" ||
      originalType.code === "other"
    ) {
      return originalType;
    }

    // 如果当前查询的客户是关系的发起方，直接显示存储的关系类型
    if (isCustomerAsInitiator) {
      return originalType;
    }

    // 如果当前查询的客户不是发起方，需要显示反向关系
    // 例如：数据库存储"A是B的父亲"，当查询B时，应该显示"A是儿子/女儿"
    this.logger.debug(`反向关系转换:
      原始关系类型: ${originalType.name}(${originalType.id})
      是否为发起方: ${isCustomerAsInitiator}
      查询客户性别: ${customerGender}
      关联客户性别: ${relatedCustomerGender}
    `);

    const reverseRelationshipMapping = {
      // 父亲 -> 儿子/女儿（根据关联客户的性别）
      1: relatedCustomerGender === "男" ? 3 : 4, // 父亲 -> 儿子(男)/女儿(女)
      // 母亲 -> 儿子/女儿（根据关联客户的性别）
      2: relatedCustomerGender === "男" ? 3 : 4, // 母亲 -> 儿子(男)/女儿(女)
      // 儿子 -> 父亲/母亲（根据关联客户的性别）
      3: relatedCustomerGender === "男" ? 1 : 2, // 儿子 -> 父亲(男)/母亲(女)
      // 女儿 -> 父亲/母亲（根据关联客户的性别）
      4: relatedCustomerGender === "男" ? 1 : 2, // 女儿 -> 父亲(男)/母亲(女)
    };

    const reverseTypeId = reverseRelationshipMapping[originalType.id];

    if (reverseTypeId) {
      const reverseType =
        await this.relationshipTypeService.findById(reverseTypeId);
      this.logger.debug(
        `关系转换结果: ${originalType.name}(${originalType.id}) -> ${reverseType?.name}(${reverseTypeId})`
      );
      return reverseType || originalType;
    }

    this.logger.debug(
      `无需转换，返回原始关系: ${originalType.name}(${originalType.id})`
    );
    return originalType;
  }

  /**
   * 获取客户的紧急联系人
   */
  async findEmergencyContacts(
    customerId: number
  ): Promise<CustomerRelationship[]> {
    try {
      return await this.customerRelationshipRepository.find({
        where: {
          customerId,
          emergencyContact: 1,
          status: "active",
        },
        relations: ["relatedCustomer", "relationshipType"],
        order: {
          contactPriority: "ASC",
        },
      });
    } catch (error) {
      this.logger.error(`获取紧急联系人失败: 客户ID ${customerId}`, error);
      throw error;
    }
  }

  /**
   * 获取关系操作日志
   */
  async findOperationLogs(
    relationshipId: number
  ): Promise<RelationshipOperationLog[]> {
    try {
      return await this.operationLogRepository.find({
        where: { relationshipId },
        order: { createTime: "DESC" },
      });
    } catch (error) {
      this.logger.error(`获取操作日志失败: 关系ID ${relationshipId}`, error);
      throw error;
    }
  }

  /**
   * 获取指定客户相关的所有操作日志（包括已删除关系的记录）
   */
  async findCustomerOperationLogs(
    customerId: number
  ): Promise<RelationshipOperationLog[]> {
    try {
      // 通过查询操作日志表，找出所有与该客户相关的操作记录
      // 这里需要通过oldData或newData中的客户信息来匹配
      const logs = await this.operationLogRepository
        .createQueryBuilder("log")
        .where(
          `(JSON_EXTRACT(log.old_data, '$.customerId') = :customerId OR 
            JSON_EXTRACT(log.old_data, '$.relatedCustomerId') = :customerId OR
            JSON_EXTRACT(log.new_data, '$.customerId') = :customerId OR
            JSON_EXTRACT(log.new_data, '$.relatedCustomerId') = :customerId)`,
          { customerId }
        )
        .orderBy("log.create_time", "DESC")
        .getMany();

      return logs;
    } catch (error) {
      this.logger.error(`获取客户操作日志失败: 客户ID ${customerId}`, error);
      throw error;
    }
  }

  /**
   * 验证关系数据
   */
  private async validateRelationshipData(
    createDto: CreateCustomerRelationshipDto,
    skipDuplicateCheck: boolean = false
  ): Promise<void> {
    // 检查是否自己与自己建立关系
    if (createDto.customerId === createDto.relatedCustomerId) {
      throw new BadRequestException("不能与自己建立关系");
    }

    // 检查是否已存在相同客户对的关系记录（不管关系类型）
    if (!skipDuplicateCheck) {
      const existingRelationship =
        await this.customerRelationshipRepository.findOne({
          where: {
            customerId: createDto.customerId,
            relatedCustomerId: createDto.relatedCustomerId,
            status: "active",
          },
        });

      if (existingRelationship) {
        throw new BadRequestException(
          `客户关系已存在，如需修改请使用编辑功能。当前关系类型：${existingRelationship.relationshipTypeId}`
        );
      }
    }

    // 获取客户信息进行高级验证
    const [customer, relatedCustomer] = await Promise.all([
      this.getCustomerInfo(createDto.customerId),
      this.getCustomerInfo(createDto.relatedCustomerId),
    ]);

    if (!customer) {
      throw new BadRequestException(`客户ID ${createDto.customerId} 不存在`);
    }
    if (!relatedCustomer) {
      throw new BadRequestException(
        `关联客户ID ${createDto.relatedCustomerId} 不存在`
      );
    }

    // 进行业务规则验证
    await this.validateBusinessRules(createDto, customer, relatedCustomer);
  }

  /**
   * 业务规则验证
   */
  private async validateBusinessRules(
    createDto: CreateCustomerRelationshipDto,
    customer: any,
    relatedCustomer: any
  ): Promise<void> {
    const relationshipType = await this.relationshipTypeService.findById(
      createDto.relationshipTypeId
    );

    if (!relationshipType) {
      throw new BadRequestException("关系类型不存在");
    }

    // 1. 配偶关系验证
    if (relationshipType.code === "spouse") {
      await this.validateSpouseRelationship(
        createDto,
        customer,
        relatedCustomer
      );
    }

    // 2. 父母子女关系验证
    if (
      ["father", "mother", "son", "daughter"].includes(relationshipType.code)
    ) {
      await this.validateParentChildRelationship(
        createDto,
        customer,
        relatedCustomer,
        relationshipType
      );
    }
  }

  /**
   * 验证配偶关系
   */
  private async validateSpouseRelationship(
    createDto: CreateCustomerRelationshipDto,
    customer: any,
    relatedCustomer: any
  ): Promise<void> {
    // 1. 检查性别：同性不能结婚
    if (customer.gender === relatedCustomer.gender) {
      throw new BadRequestException(
        `同性不能建立配偶关系：${customer.name}(${customer.gender}) 和 ${relatedCustomer.name}(${relatedCustomer.gender})`
      );
    }

    // 2. 检查是否已有配偶：一个人只能有一个配偶
    const existingSpouseForCustomer =
      await this.customerRelationshipRepository.findOne({
        where: {
          customerId: createDto.customerId,
          relationshipTypeId: 5, // 配偶关系ID
          status: "active",
        },
      });

    if (existingSpouseForCustomer) {
      const existingSpouse = await this.getCustomerInfo(
        existingSpouseForCustomer.relatedCustomerId
      );
      throw new BadRequestException(
        `${customer.name} 已有配偶 ${existingSpouse?.name}，不能再建立新的配偶关系`
      );
    }

    const existingSpouseForRelated =
      await this.customerRelationshipRepository.findOne({
        where: {
          customerId: createDto.relatedCustomerId,
          relationshipTypeId: 5, // 配偶关系ID
          status: "active",
        },
      });

    if (existingSpouseForRelated) {
      const existingSpouse = await this.getCustomerInfo(
        existingSpouseForRelated.relatedCustomerId
      );
      throw new BadRequestException(
        `${relatedCustomer.name} 已有配偶 ${existingSpouse?.name}，不能再建立新的配偶关系`
      );
    }

    // 3. 年龄合理性检查（可选：年龄差距不超过20岁）
    const customerAge = this.calculateAge(customer.birthday);
    const relatedAge = this.calculateAge(relatedCustomer.birthday);

    if (Math.abs(customerAge - relatedAge) > 20) {
      this.logger.warn(
        `配偶年龄差距较大：${customer.name}(${customerAge}岁) 和 ${relatedCustomer.name}(${relatedAge}岁)`
      );
    }
  }

  /**
   * 验证父母子女关系
   */
  private async validateParentChildRelationship(
    createDto: CreateCustomerRelationshipDto,
    customer: any,
    relatedCustomer: any,
    relationshipType: any
  ): Promise<void> {
    const customerAge = this.calculateAge(customer.birthday);
    const relatedAge = this.calculateAge(relatedCustomer.birthday);

    // 父母子女关系的年龄逻辑验证
    // 数据格式：relatedCustomer(所选客户) 是 customer(当前客户) 的 relationshipType
    // 例如：熊志文是曾哲宇的父亲（用户选择了"父亲"）

    if (
      relationshipType.code === "father" ||
      relationshipType.code === "mother"
    ) {
      // 父母关系：relatedCustomer(所选客户)是customer(当前客户)的父母
      // 所以relatedCustomer年龄应该大于customer
      if (relatedAge <= customerAge) {
        throw new BadRequestException(
          `年龄不符合逻辑：${relationshipType.name} ${relatedCustomer.name}(${relatedAge}岁) 的年龄应该大于子女 ${customer.name}(${customerAge}岁)`
        );
      }

      // 年龄差距应该合理（至少15岁，最多60岁）
      const ageDiff = relatedAge - customerAge;
      if (ageDiff < 15) {
        throw new BadRequestException(
          `年龄差距不合理：${relationshipType.name} ${relatedCustomer.name}(${relatedAge}岁) 与子女 ${customer.name}(${customerAge}岁) 年龄差距过小(${ageDiff}岁)`
        );
      }
      if (ageDiff > 60) {
        this.logger.warn(
          `年龄差距较大：${relationshipType.name} ${relatedCustomer.name}(${relatedAge}岁) 与子女 ${customer.name}(${customerAge}岁) 年龄差距为${ageDiff}岁`
        );
      }
    }

    if (
      relationshipType.code === "son" ||
      relationshipType.code === "daughter"
    ) {
      // 子女关系：relatedCustomer(所选客户)是customer(当前客户)的子女
      // 所以relatedCustomer年龄应该小于customer
      if (relatedAge >= customerAge) {
        throw new BadRequestException(
          `年龄不符合逻辑：${relationshipType.name} ${relatedCustomer.name}(${relatedAge}岁) 的年龄应该小于父母 ${customer.name}(${customerAge}岁)`
        );
      }

      // 年龄差距应该合理
      const ageDiff = customerAge - relatedAge;
      if (ageDiff < 15) {
        throw new BadRequestException(
          `年龄差距不合理：${relationshipType.name} ${relatedCustomer.name}(${relatedAge}岁) 与父母 ${customer.name}(${customerAge}岁) 年龄差距过小(${ageDiff}岁)`
        );
      }
    }

    // 性别逻辑验证
    // 数据格式：relatedCustomer(所选客户) 是 customer(当前客户) 的 relationshipType
    // 所以验证的是所选客户的性别是否符合该关系类型
    if (relationshipType.code === "father" && relatedCustomer.gender !== "男") {
      throw new BadRequestException(
        `父亲关系要求所选客户 ${relatedCustomer.name} 为男性，但实际性别为 ${relatedCustomer.gender}`
      );
    }
    if (relationshipType.code === "mother" && relatedCustomer.gender !== "女") {
      throw new BadRequestException(
        `母亲关系要求所选客户 ${relatedCustomer.name} 为女性，但实际性别为 ${relatedCustomer.gender}`
      );
    }
    if (relationshipType.code === "son" && relatedCustomer.gender !== "男") {
      throw new BadRequestException(
        `儿子关系要求所选客户 ${relatedCustomer.name} 为男性，但实际性别为 ${relatedCustomer.gender}`
      );
    }
    if (
      relationshipType.code === "daughter" &&
      relatedCustomer.gender !== "女"
    ) {
      throw new BadRequestException(
        `女儿关系要求所选客户 ${relatedCustomer.name} 为女性，但实际性别为 ${relatedCustomer.gender}`
      );
    }
  }

  /**
   * 获取客户信息
   */
  private async getCustomerInfo(customerId: number): Promise<any> {
    try {
      // 注意：这里需要根据实际的Customer实体进行查询
      // 如果没有Customer实体，可以直接查询数据库
      const result = await this.dataSource.query(
        "SELECT ID, name, gender, birthday FROM Customer WHERE ID = ?",
        [customerId]
      );
      return result[0] || null;
    } catch (error) {
      this.logger.error(`获取客户信息失败：${customerId}`, error);
      return null;
    }
  }

  /**
   * 计算年龄
   */
  private calculateAge(birthday: string | Date): number {
    if (!birthday) return 0;

    const birthDate = new Date(birthday);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  }

  /**
   * 创建反向关系
   */
  private async createReverseRelationship(
    relationship: CustomerRelationship,
    relationshipType: any,
    operatorInfo: any,
    queryRunner: any
  ): Promise<void> {
    let reverseTypeId: number;

    // 根据关系类型确定反向关系类型ID
    if (relationshipType.isSymmetricBool) {
      // 对称关系（如配偶），使用相同的关系类型ID
      reverseTypeId = relationship.relationshipTypeId;
    } else {
      // 非对称关系，根据映射规则确定反向关系类型
      reverseTypeId = await this.getReverseRelationshipTypeId(
        relationship.relationshipTypeId,
        relationship.customerId,
        relationship.relatedCustomerId,
        queryRunner
      );
    }

    // 如果找到了对应的反向关系类型，则创建反向关系
    if (reverseTypeId) {
      const reverseRelationship = this.customerRelationshipRepository.create({
        customerId: relationship.relatedCustomerId,
        relatedCustomerId: relationship.customerId,
        relationshipTypeId: reverseTypeId,
        isPrimary: relationship.isPrimary,
        notes: relationship.notes,
        emergencyContact: relationship.emergencyContact,
        contactPriority: relationship.contactPriority,
        remarks: relationship.remarks,
        createdBy: operatorInfo.id,
        status: "active",
      });

      const savedReverseRelationship =
        await queryRunner.manager.save(reverseRelationship);

      // 获取相关客户信息用于日志记录
      const reverseRelatedCustomer = await this.customerService.findOne(
        savedReverseRelationship.relatedCustomerId
      );
      const reverseLogData = {
        ...savedReverseRelationship,
        relatedCustomerName: reverseRelatedCustomer?.name || "未知客户",
      };

      await this.createOperationLog(
        savedReverseRelationship.id,
        "create",
        operatorInfo,
        null,
        reverseLogData,
        "自动创建反向关系",
        queryRunner
      );

      this.logger.log(
        `自动创建反向关系: ${relationship.relatedCustomerId} -> ${relationship.customerId} (类型ID: ${reverseTypeId})`
      );
    }
  }

  /**
   * 获取反向关系类型ID
   * 根据业务规则映射正向关系到反向关系
   * 注意：父母子女关系需要根据对方性别来确定具体的反向关系类型
   * 这个方法现在改为异步，需要查询客户性别信息
   */
  private async getReverseRelationshipTypeId(
    relationshipTypeId: number,
    customerId: number,
    relatedCustomerId: number,
    queryRunner: any
  ): Promise<number | null> {
    // 对称关系直接返回相同类型
    if (relationshipTypeId === 5 || relationshipTypeId === 6) {
      return relationshipTypeId;
    }

    // 获取相关客户的性别信息
    const customer = await queryRunner.manager.findOne("Customer", {
      where: { ID: customerId },
    });
    const relatedCustomer = await queryRunner.manager.findOne("Customer", {
      where: { ID: relatedCustomerId },
    });

    if (!customer || !relatedCustomer) {
      this.logger.error(
        `无法获取客户信息: customerId=${customerId}, relatedCustomerId=${relatedCustomerId}`
      );
      return null;
    }

    this.logger.debug(`反向关系映射: 
      原始关系类型: ${relationshipTypeId}
      发起客户: ${customer.name}(${customer.gender})
      关联客户: ${relatedCustomer.name}(${relatedCustomer.gender})
    `);

    // 使用公共的反向关系映射逻辑
    return this.calculateReverseRelationshipType(
      relationshipTypeId,
      customer.gender,
      relatedCustomer.gender
    );
  }

  /**
   * 计算反向关系类型ID（公共方法）
   *
   * 业务逻辑说明：
   * - 当用户设置 "A是B的X关系" 时，反向关系就是 "B是A的Y关系"
   * - 对于父母子女关系，需要根据发起人（A）的性别来确定反向关系
   *
   * @param relationshipTypeId 正向关系类型ID
   * @param initiatorGender 发起人性别（设置关系的人）
   * @param targetGender 目标人性别（被设置关系的人）
   * @returns 反向关系类型ID
   */
  public calculateReverseRelationshipType(
    relationshipTypeId: number,
    initiatorGender: string,
    targetGender: string
  ): number | null {
    switch (relationshipTypeId) {
      case 1: // 父亲 -> 根据发起人性别决定是儿子还是女儿
        // 例如：曾哲宇(男)设置熊志文为父亲 -> 熊志文的儿子是曾哲宇
        return initiatorGender === "男" ? 3 : 4; // 儿子 : 女儿

      case 2: // 母亲 -> 根据发起人性别决定是儿子还是女儿
        // 例如：曾哲宇(男)设置李母亲为母亲 -> 李母亲的儿子是曾哲宇
        return initiatorGender === "男" ? 3 : 4; // 儿子 : 女儿

      case 3: // 儿子 -> 根据发起人性别决定是父亲还是母亲
        // 例如：丁红梅(女)设置曾哲宇为儿子 -> 曾哲宇的母亲是丁红梅
        return initiatorGender === "男" ? 1 : 2; // 父亲 : 母亲

      case 4: // 女儿 -> 根据发起人性别决定是父亲还是母亲
        // 例如：丁红梅(女)设置小女孩为女儿 -> 小女孩的母亲是丁红梅
        return initiatorGender === "男" ? 1 : 2; // 父亲 : 母亲

      case 5: // 配偶 -> 配偶（对称关系）
        return 5;

      case 6: // 其他 -> 其他（对称关系）
        return 6;

      default:
        this.logger.warn(`未知的关系类型ID: ${relationshipTypeId}`);
        return null;
    }
  }

  /**
   * 删除关系及其反向关系
   */
  private async deleteRelationshipAndReverse(
    relationship: CustomerRelationship,
    queryRunner: any,
    operatorInfo: { id: number; name: string; role: string; ip?: string }
  ): Promise<void> {
    // 删除反向关系
    await this.removeReverseRelationship(relationship, queryRunner);

    // 删除主关系
    await queryRunner.manager.remove(CustomerRelationship, relationship);

    this.logger.debug(
      `删除关系及其反向关系: ${relationship.customerId} <-> ${relationship.relatedCustomerId}`
    );
  }

  /**
   * 内部创建关系方法（用于事务内调用）
   */
  private async createRelationshipInternal(
    createDto: any,
    operatorInfo: { id: number; name: string; role: string; ip?: string },
    queryRunner: any
  ): Promise<CustomerRelationship> {
    // 1. 验证数据（但跳过重复检查，因为我们已经删除了旧关系）
    await this.validateRelationshipDataForUpdate(createDto);

    // 2. 获取关系类型信息
    const relationshipType = await this.relationshipTypeService.findById(
      createDto.relationshipTypeId
    );
    if (!relationshipType) {
      throw new BadRequestException("关系类型不存在");
    }

    // 3. 创建正向关系
    const relationship = this.customerRelationshipRepository.create({
      customerId: createDto.customerId,
      relatedCustomerId: createDto.relatedCustomerId,
      relationshipTypeId: createDto.relationshipTypeId,
      isPrimary: createDto.isPrimary ? 1 : 0,
      notes: createDto.notes,
      emergencyContact: createDto.emergencyContact ? 1 : 0,
      contactPriority: createDto.contactPriority || 99,
      remarks: createDto.remarks,
      createdBy: operatorInfo.id,
      status: "active",
    });

    const savedRelationship = await queryRunner.manager.save(relationship);

    // 4. 处理反向关系
    await this.createReverseRelationship(
      savedRelationship,
      relationshipType,
      operatorInfo,
      queryRunner
    );

    return savedRelationship;
  }

  /**
   * 验证关系数据（用于更新，跳过重复检查）
   */
  private async validateRelationshipDataForUpdate(
    createDto: any
  ): Promise<void> {
    // 调用原验证方法，但跳过重复检查
    await this.validateRelationshipData(createDto, true);
  }

  /**
   * 更新反向关系
   */
  private async updateReverseRelationship(
    relationship: CustomerRelationship,
    oldRelationshipTypeId: number,
    newRelationshipTypeId: number,
    queryRunner: any
  ): Promise<void> {
    // 查找对应的反向关系
    const reverseRelationship = await queryRunner.manager.findOne(
      CustomerRelationship,
      {
        where: {
          customerId: relationship.relatedCustomerId,
          relatedCustomerId: relationship.customerId,
          status: "active",
        },
      }
    );

    if (reverseRelationship) {
      // 获取客户性别信息用于计算新的反向关系类型
      const customer = await queryRunner.manager.findOne("Customer", {
        where: { ID: relationship.customerId },
      });
      const relatedCustomer = await queryRunner.manager.findOne("Customer", {
        where: { ID: relationship.relatedCustomerId },
      });

      if (customer && relatedCustomer) {
        // 计算新的反向关系类型ID
        const newReverseTypeId = await this.getReverseRelationshipTypeId(
          newRelationshipTypeId,
          relationship.customerId,
          relationship.relatedCustomerId,
          queryRunner
        );

        if (newReverseTypeId) {
          // 更新反向关系的类型
          this.logger.debug(
            `准备更新反向关系: ID=${reverseRelationship.id}, 旧类型=${reverseRelationship.relationshipTypeId}, 新类型=${newReverseTypeId}`
          );
          reverseRelationship.relationshipTypeId = newReverseTypeId;
          await queryRunner.manager.save(reverseRelationship);

          this.logger.log(
            `更新反向关系成功: ${relationship.relatedCustomerId} -> ${relationship.customerId} (类型ID: ${reverseRelationship.relationshipTypeId} -> ${newReverseTypeId})`
          );
        } else {
          this.logger.warn(
            `无法计算反向关系类型，跳过更新: 新关系类型=${newRelationshipTypeId}`
          );
        }
      }
    }
  }

  /**
   * 删除反向关系
   */
  private async removeReverseRelationship(
    relationship: CustomerRelationship,
    queryRunner: any
  ): Promise<void> {
    const reverseRelationships = await queryRunner.manager.find(
      CustomerRelationship,
      {
        where: {
          customerId: relationship.relatedCustomerId,
          relatedCustomerId: relationship.customerId,
        },
      }
    );

    for (const reverseRelationship of reverseRelationships) {
      await queryRunner.manager.delete(
        CustomerRelationship,
        reverseRelationship.id
      );
    }
  }

  /**
   * 创建操作日志
   */
  private async createOperationLog(
    relationshipId: number,
    operationType: string,
    operatorInfo: any,
    oldData: any,
    newData: any,
    operationReason: string,
    queryRunner: any
  ): Promise<void> {
    this.logger.debug(
      `创建操作日志: relationshipId=${relationshipId}, operationType=${operationType}, operator=${operatorInfo.name}`
    );

    // 生成详细的操作描述
    const operationDetails = this.generateDetailedOperationDescription(
      operationType,
      oldData,
      newData
    );

    this.logger.debug(`生成的操作描述: ${operationDetails}`);

    const log = this.operationLogRepository.create({
      relationshipId,
      operationType,
      operatorId: operatorInfo.id,
      operatorName: operatorInfo.name,
      operatorRole: operatorInfo.role,
      operationDetails,
      oldData: oldData,
      newData: newData,
      operationReason,
      clientIp: operatorInfo.ip,
    });

    this.logger.debug(`准备保存操作日志到数据库`);

    const savedLog = await queryRunner.manager.save(log);

    this.logger.debug(`操作日志保存成功: ID=${savedLog.id}`);
  }

  /**
   * 生成详细的操作描述
   */
  private generateDetailedOperationDescription(
    operationType: string,
    oldData: any,
    newData: any
  ): string {
    const relationshipTypeMap = {
      1: "父亲",
      2: "母亲",
      3: "儿子",
      4: "女儿",
      5: "配偶",
      6: "其他",
    };

    // 获取相关客户姓名
    const getCustomerName = (data: any): string => {
      return (
        data?.relatedCustomerName ||
        data?.relatedCustomer?.name ||
        data?.customer?.name ||
        "未知客户"
      );
    };

    // 获取关系类型名称
    const getRelationshipName = (typeId: number): string => {
      return relationshipTypeMap[typeId] || "未知关系";
    };

    switch (operationType) {
      case "create":
        if (newData) {
          const customerName = getCustomerName(newData);
          const relationshipName = getRelationshipName(
            newData.relationshipTypeId
          );
          return `添加客户关系 (${customerName}，设置为${relationshipName})`;
        }
        return "创建客户关系";

      case "update":
        if (
          oldData &&
          newData &&
          oldData.relationshipTypeId !== newData.relationshipTypeId
        ) {
          const customerName = getCustomerName(newData);
          const oldRelationship = getRelationshipName(
            oldData.relationshipTypeId
          );
          const newRelationship = getRelationshipName(
            newData.relationshipTypeId
          );
          return `更新客户关系 (${customerName}，从${oldRelationship}改为${newRelationship})`;
        } else if (newData) {
          const customerName = getCustomerName(newData);
          return `更新客户关系 (${customerName})`;
        }
        return "更新客户关系";

      case "delete":
        if (oldData) {
          const customerName = getCustomerName(oldData);
          const relationshipName = getRelationshipName(
            oldData.relationshipTypeId
          );
          return `删除客户关系 (${customerName}，删除${relationshipName}关系)`;
        }
        return "删除客户关系";

      default:
        return `${operationType}客户关系`;
    }
  }
}
