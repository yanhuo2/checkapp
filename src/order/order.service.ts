import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection, SelectQueryBuilder, Brackets } from 'typeorm';
import { Order } from './entities/order.entity';
import { PaginatedResponseDto } from './dto/pagination.dto';
import { FollowupService } from '../followup/followup.service';
import { OrderCustomPrompt } from './entities/order-custom-prompt.entity';
import { Customer } from '../customer/entities/customer.entity';
import { Advice } from '../advice/entities/advice.entity';
import { AdviceModule } from '../advice-module/entities/advice-module.entity';
import { User } from '../user/entities/user.entity';
import { HospitalSystemApi } from '../hospital/entities/hospital-system-api.entity';

@Injectable()
export class OrderService {
  private readonly logger = new Logger(OrderService.name);
  private cache = new Map<string, { data: any; timestamp: number }>();
  private CACHE_TTL = 15 * 60 * 1000; // 15分钟缓存

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderCustomPrompt)
    private readonly orderCustomPromptRepository: Repository<OrderCustomPrompt>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(Advice)
    private readonly adviceRepository: Repository<Advice>,
    @InjectRepository(AdviceModule)
    private readonly adviceModuleRepository: Repository<AdviceModule>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(HospitalSystemApi)
    private readonly hospitalSystemApiRepository: Repository<HospitalSystemApi>,
    private readonly connection: Connection,
    private readonly followupService: FollowupService,
  ) {}

  async create(order: Partial<Order>): Promise<Order> {
    const newOrder = this.orderRepository.create(order);
    return this.orderRepository.save(newOrder);
  }

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find();
  }

  async findOne(id: number): Promise<Order | null> {
    return this.orderRepository.findOneBy({ ID: id });
  }

  async update(id: number, order: Partial<Order>): Promise<Order> {
    await this.orderRepository.update(id, order);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.orderRepository.delete(id);
  }

  async getOrdersByDate(
    startDate: string,
    endDate: string,
    moduleId?: string,
    doctorId?: string,
    customerName?: string,
    customerPhone?: string,
    orderType?: string,
    groupName?: string,
    diagnosisName?: string,
    gender?: string,
    minAge?: string,
    maxAge?: string,
    hospitalName?: string,
    followupStatus?: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginatedResponseDto<Order>> {
    try {
      const startTime = Date.now();
      this.logger.log(`开始查询订单，诊断名称: ${diagnosisName}, 时间范围: ${startDate || '不限'} - ${endDate}`);

      // 创建基础查询构建器
      let queryBuilder = this.orderRepository
        .createQueryBuilder('o')
        .leftJoin('Customer', 'c', 'o.Customer_ID = c.ID')
        .leftJoin('Customer_Phone', 'cp', 'c.ID = cp.Customer_ID')
        .leftJoin('Hospital_System_Api', 'hsa', 'o.api_id = hsa.ID');

      // 添加诊断名称关联查询
      if (diagnosisName) {
        queryBuilder = queryBuilder
          .leftJoin('Order_Summary', 'os', 'os.OrderID = o.ID')
          .leftJoin('Summary', 's', 'os.SummaryID = s.ID');
      }

      // 添加随访状态关联查询
      if (followupStatus) {
        queryBuilder = queryBuilder
          .leftJoin('Followup', 'f', 'f.customer_id = o.Customer_ID')
          .leftJoin('Followup_Dictionary', 'fd', 'f.status_dict_id = fd.id');
      }

      // 添加基本时间筛选条件
      if (startDate) {
        queryBuilder = queryBuilder.where('DATE(o.Order_Time) BETWEEN DATE(:startDate) AND DATE(:endDate)', {
          startDate,
          endDate
        });
      } else {
        queryBuilder = queryBuilder.where('DATE(o.Order_Time) <= DATE(:endDate)', { endDate });
      }

      // 添加模块筛选条件
      if (moduleId) {
        queryBuilder = queryBuilder.andWhere(
          'EXISTS (SELECT 1 FROM Advice a1 WHERE a1.Customer_ID = o.Customer_ID AND a1.Advice_Module_ID = :moduleId AND a1.datetime = (SELECT MAX(datetime) FROM Advice a2 WHERE a2.Customer_ID = a1.Customer_ID))',
          { moduleId }
        );
      }

      // 添加医生筛选条件 - 需要通过子查询获取最新建议的医生ID
      if (doctorId) {
        queryBuilder = queryBuilder.andWhere(
          'EXISTS (SELECT 1 FROM Advice a WHERE a.Customer_ID = o.Customer_ID AND a.Advice_User_ID = :doctorId AND a.datetime = (SELECT MAX(datetime) FROM Advice a2 WHERE a2.Customer_ID = a.Customer_ID))',
          { doctorId }
        );
      }

      // 添加客户姓名筛选条件
      if (customerName) {
        queryBuilder = queryBuilder.andWhere('c.name LIKE :customerName', {
          customerName: `%${customerName}%`
        });
      }

      // 添加客户电话筛选条件
      if (customerPhone) {
        queryBuilder = queryBuilder.andWhere('cp.Phone LIKE :customerPhone', {
          customerPhone: `%${customerPhone}%`
        });
      }

      // 添加订单类型筛选条件
      if (orderType) {
        queryBuilder = queryBuilder.andWhere('o.Order_Type = :orderType', { orderType });
      }

      // 添加套餐名称筛选条件
      if (groupName) {
        queryBuilder = queryBuilder.andWhere('o.Check_Group_Name LIKE :groupName', {
          groupName: `%${groupName}%`
        });
      }

      // 添加诊断名称筛选条件
      if (diagnosisName) {
        queryBuilder = queryBuilder.andWhere('s.diagnosisName LIKE :diagnosisName', {
          diagnosisName: `%${diagnosisName}%`
        });
      }

      // 添加性别筛选条件
      if (gender) {
        const genderValue = gender === '男' ? 'M' : (gender === '女' ? 'F' : gender);
        queryBuilder = queryBuilder.andWhere('c.gender = :gender', { gender: genderValue });
        this.logger.log(`性别筛选: ${gender} 被转换为 ${genderValue}`);
      }

      // 添加年龄范围筛选条件
      if (minAge && maxAge) {
        queryBuilder = queryBuilder.andWhere(
          'TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) >= :minAge AND TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) <= :maxAge',
          { minAge: parseInt(minAge), maxAge: parseInt(maxAge) }
        );
        this.logger.log(`年龄筛选条件: 最小${minAge}岁, 最大${maxAge}岁`);
      }

      // 添加医院筛选条件
      if (hospitalName) {
        queryBuilder = queryBuilder.andWhere('hsa.name = :hospitalName', { hospitalName });
      }

      // 添加随访状态筛选条件
      if (followupStatus) {
        if (followupStatus === 'pending') {
          queryBuilder = queryBuilder.andWhere(
            'EXISTS (SELECT 1 FROM Followup f JOIN Followup_Dictionary fd ON f.status_dict_id = fd.id WHERE f.customer_id = o.Customer_ID AND fd.category = :category AND (fd.code = :code OR fd.name = :name) AND f.followup_date IS NOT NULL)',
            { category: 'FOLLOWUP_STATUS', code: 'PENDING', name: '待随访' }
          );
        } else if (followupStatus === 'today') {
          queryBuilder = queryBuilder.andWhere(
            'EXISTS (SELECT 1 FROM Followup f JOIN Followup_Dictionary fd ON f.status_dict_id = fd.id WHERE f.customer_id = o.Customer_ID AND fd.category = :category AND (fd.code = :code OR fd.name = :name) AND f.followup_date = CURDATE())',
            { category: 'FOLLOWUP_STATUS', code: 'PENDING', name: '待随访' }
          );
        }
      }

      // 获取总记录数
      const countStartTime = Date.now();
      const countQueryBuilder = queryBuilder.clone();
      const total = await countQueryBuilder
        .select('COUNT(DISTINCT o.ID)', 'total')
        .getRawOne()
        .then(result => parseInt(result.total));
      
      this.logger.log(`总数查询耗时: ${Date.now() - countStartTime}ms`);

      const totalPages = Math.ceil(total / limit);
      this.logger.log(`查询总记录数: ${total}, 总页数: ${totalPages}`);

      if (total === 0) {
        return {
          data: [],
          pagination: {
            total: 0,
            totalPages: 0,
            currentPage: page,
            limit: Number(limit),
          },
        };
      }

      // 获取分页的订单ID列表
      const dataStartTime = Date.now();
      
      const baseQuery = queryBuilder
        .select([
          'DISTINCT o.ID as order_id',
          'o.Order_Time'
        ])
        .orderBy('o.Order_Time', 'DESC')
        .addOrderBy('o.ID', 'DESC')
        .limit(Number(limit))
        .offset((page - 1) * limit);

      const orderIds = await baseQuery.getRawMany();
      
      if (!orderIds || orderIds.length === 0) {
        return {
          data: [],
          pagination: {
            total,
            totalPages,
            currentPage: page,
            limit: Number(limit),
          },
        };
      }

      const ids = orderIds.map((row) => row.order_id);
      this.logger.log(`当前页查询到 ${orderIds.length} 条记录，IDs: ${JSON.stringify(ids.slice(0, 5))}...`);

      // 获取具体数据 - 这部分仍使用原生SQL，因为涉及复杂的聚合和JSON函数
      const query = `
          WITH LatestAdvice AS (
            SELECT 
              a.Customer_ID,
              a.Advice_Module_ID,
              a.Advice_User_ID,
              a.Assign_User_ID,
              a.AI_Created,
              a.datetime,
              ROW_NUMBER() OVER (PARTITION BY a.Customer_ID ORDER BY a.datetime DESC) as rn
            FROM Advice a
            JOIN Orders o ON a.Customer_ID = o.Customer_ID
            WHERE o.ID IN (${ids.join(',')})
          ),
          DiagnosisSummary AS (
            SELECT 
              o.ID,
              GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
            FROM Orders o
            LEFT JOIN Order_Summary os ON o.ID = os.OrderID
            LEFT JOIN Summary s ON os.SummaryID = s.ID
            WHERE o.ID IN (${ids.join(',')})
            GROUP BY o.ID
          )
          SELECT 
            o.ID,
            o.ID as OrderID,
            o.Customer_ID,
            o.Order_Code,
            o.Order_Time,
            o.Order_Type,
            o.Check_Group_ID,
            o.Check_Group_Name,
            o.api_id,
            COALESCE(hsa.name, '-') as data_source_name,
            c.name,
            cp.Phone as phone,
            c.gender,
            c.birthday,
            c.ID AS customer_id,
            COALESCE(ds2.diagnosisNames, '-') as diagnosisNames,
            la.Advice_Module_ID,
            la.Advice_User_ID, 
            la.Assign_User_ID,
            CASE WHEN la.AI_Created = 1 THEN true ELSE false END as ai_created,
            am.name as AdviceModuleName,
            COALESCE(u1.Name, '-') as managerName,
            COALESCE(u2.Name, '-') as doctorName,
            JSON_OBJECT(
              'id', COALESCE(u1.ID, 0),
              'name', COALESCE(u1.Name, '未知'),
              'username', COALESCE(u1.Username, '未知'),
              'phone', COALESCE(u1.Phone, '未知'),
              'role', 'manager',
              'assign_user_id', COALESCE(la.Assign_User_ID, 0)
            ) as manager_debug,
            JSON_OBJECT(
              'id', COALESCE(u2.ID, 0),
              'name', COALESCE(u2.Name, '未知'),
              'username', COALESCE(u2.Username, '未知'),
              'phone', COALESCE(u2.Phone, '未知'),
              'role', 'doctor',
              'advice_user_id', COALESCE(la.Advice_User_ID, 0)
            ) as doctor_debug,
            (
              SELECT JSON_ARRAYAGG(
                JSON_OBJECT(
                  'ID', f.ID,
                  'customerId', f.customer_id,
                  'followupRole', f.followup_role,
                  'roleId', f.role_id,
                  'roleName', sp.Name,
                  'staffId', f.staff_id,
                  'staffName', staff.Name,
                  'followupDate', f.followup_date,
                  'nextFollowupDate', f.next_followup_date,
                  'statusDictId', f.status_dict_id,
                  'statusName', fd.name,
                  'isOverdue', CASE WHEN f.next_followup_date < CURDATE() THEN true ELSE false END,
                  'displayText', CONCAT(
                    COALESCE(sp.Name, f.followup_role), 
                    '下次随访时间：', 
                    DATE_FORMAT(f.next_followup_date, '%Y-%m-%d'),
                    CASE WHEN f.next_followup_date < CURDATE() THEN '（时间超时）' ELSE '' END
                  )
                )
              )
              FROM Followup f
              LEFT JOIN Followup_Dictionary fd ON f.status_dict_id = fd.id
              LEFT JOIN Staff_Position sp ON f.role_id = sp.ID
              LEFT JOIN User staff ON f.staff_id = staff.ID
              WHERE f.customer_id = o.Customer_ID 
                AND f.status_dict_id IN (
                  SELECT id FROM Followup_Dictionary 
                  WHERE category = 'FOLLOWUP_STATUS' 
                  AND (code = 'PENDING' OR name = '待随访')
                )
                AND f.next_followup_date IS NOT NULL
            ) as followup_info
          FROM Orders o
          JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          LEFT JOIN DiagnosisSummary ds2 ON o.ID = ds2.ID
          LEFT JOIN LatestAdvice la ON o.Customer_ID = la.Customer_ID AND la.rn = 1
          LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
          LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID AND la.Assign_User_ID IS NOT NULL
          LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID AND la.Advice_User_ID IS NOT NULL
          WHERE o.ID IN (${ids.join(',')})
          ORDER BY o.Order_Time DESC, o.ID DESC
      `;

      const result = await this.orderRepository.query(query);
      this.logger.log(`数据查询耗时: ${Date.now() - dataStartTime}ms`);
      this.logger.log(`查询到 ${result.length} 条记录`);

      // 记录总查询时间
      this.logger.log(`总查询耗时: ${Date.now() - startTime}ms`);

      return {
        data: result,
        pagination: {
          total,
          totalPages,
          currentPage: page,
          limit: Number(limit),
        },
      };
    } catch (error) {
      console.error('Error in getOrdersByDate:', error);
      this.logger.error(`订单查询失败: ${error.message}`);
      throw error;
    }
  }

  async getDatesWithOrders(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = 'dates_with_orders';

      // 检查缓存
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      const query = `
        SELECT DISTINCT Order_Time 
        FROM Orders 
        WHERE Order_Time IS NOT NULL 
        ORDER BY Order_Time DESC
        LIMIT 90
      `;

      const result = await this.orderRepository.query(query);
      const dates = result.map((row) => row.Order_Time);

      // 存入缓存
      this.cache.set(cacheKey, { data: dates, timestamp: Date.now() });

      return dates;
    } catch (error) {
      console.error('Error getting dates with orders:', error);
      throw new Error(`Failed to get dates with orders: ${error.message}`);
    }
  }

  async getOrdersByID(orderId: string): Promise<Order[]> {
    try {
      // 首先判断参数是数字ID还是UUID
      const isNumeric = /^\d+$/.test(orderId);
      
      // 构建更高效的查询
      const query = `
          SELECT 
            o.ID,
            o.ID as OrderID,
            o.Customer_ID,
            o.Order_Code,
            o.Order_Time,
            o.api_id,
            o.hospital_id,
            o.system_id,
            o.pkg_name,
            COALESCE(hsa.name, '-') as data_source_name,
            c.name AS customer_name,
            cp.Phone AS customer_phone,
            c.ID AS customer_id,
            c.Customer_Number AS customerNumber,
            c.gender AS customer_gender,
            c.birthday AS customer_birthday,
            c.email,
            c.address,
            c.marital_status,
            c.occupation,
            c.blood_type,
            c.emergency_contact,
            c.emergency_phone,
            -- 获取最新的身高体重信息
            (SELECT height FROM Physical_Exam_Record 
             WHERE Customer_ID = c.ID 
             ORDER BY exam_date DESC LIMIT 1) as height,
            (SELECT weight FROM Physical_Exam_Record 
             WHERE Customer_ID = c.ID 
             ORDER BY exam_date DESC LIMIT 1) as weight,
            -- 通过Order_Review表关联Review表
            (SELECT r.ID 
             FROM Order_Review or_r 
             JOIN Review r ON or_r.ReviewID = r.ID 
             WHERE or_r.OrderID = o.ID 
             LIMIT 1) as ReviewID,
            -- 诊断名称直接从关联表查询，避免子查询
            (SELECT GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') 
             FROM Order_Summary os 
             JOIN Summary s ON os.SummaryID = s.ID 
             WHERE os.OrderID = o.ID) as diagnosisNames,
            -- 最新的建议模块ID和相关信息
            (SELECT a.Advice_Module_ID 
             FROM Advice a 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as Advice_Module_ID,
            (SELECT am.name 
             FROM Advice a 
             JOIN Advice_Module am ON a.Advice_Module_ID = am.ID 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as AdviceModuleName,
            -- 管理者和医生信息
            (SELECT u.Name 
             FROM Advice a 
             JOIN User u ON a.Assign_User_ID = u.ID 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as managerName,
            (SELECT u.Name 
             FROM Advice a 
             JOIN User u ON a.Advice_User_ID = u.ID 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as doctorName,
            -- 获取最新的建议是否由AI创建
            (SELECT a.AI_Created 
             FROM Advice a 
             WHERE a.Customer_ID = o.Customer_ID 
             ORDER BY a.datetime DESC LIMIT 1) as ai_created
          FROM Orders o
          LEFT JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          WHERE 
      `;
      
      let finalQuery = '';
      let queryParams = [];
      
      if (isNumeric) {
        finalQuery = query + 'o.ID = ?';
        queryParams = [orderId];
      } else {
        finalQuery = query + 'o.Order_Code = ?';
        queryParams = [orderId];
      }
      
      const result = await this.orderRepository.query(finalQuery, queryParams);
      
      if (!result || result.length === 0) {
        throw new Error(`未找到ID为 ${orderId} 的订单`);
      }
      
      return result;
    } catch (error) {
      this.logger.error(`订单查询失败: ${error.message}`);
      throw error;
    }
  }

  async getDiagnosisNames(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = 'diagnosis_names';

      // 检查缓存
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      const query = `
        SELECT DISTINCT diagnosisName 
        FROM Summary 
        WHERE diagnosisName IS NOT NULL 
        ORDER BY diagnosisName
      `;

      const result = await this.orderRepository.query(query);
      const diagnosisNames = result.map((row) => row.diagnosisName);

      // 存入缓存
      this.cache.set(cacheKey, { data: diagnosisNames, timestamp: Date.now() });

      return diagnosisNames;
    } catch (error) {
      console.error('Error getting diagnosis names:', error);
      throw new Error(`Failed to get diagnosis names: ${error.message}`);
    }
  }

  async getOrderTypes(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = 'order_types';

      // 检查缓存
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      const query = `
        SELECT DISTINCT Order_Type 
        FROM Orders 
        WHERE Order_Type IS NOT NULL 
        ORDER BY Order_Type
      `;

      const result = await this.orderRepository.query(query);
      const orderTypes = result.map((row) => row.Order_Type);

      // 存入缓存
      this.cache.set(cacheKey, { data: orderTypes, timestamp: Date.now() });

      return orderTypes;
    } catch (error) {
      console.error('Error getting order types:', error);
      throw new Error(`Failed to get order types: ${error.message}`);
    }
  }

  async getHospitals(): Promise<string[]> {
    try {
      // 使用缓存键
      const cacheKey = 'hospitals';

      // 检查缓存
      const cachedData = this.cache.get(cacheKey);
      if (cachedData && Date.now() - cachedData.timestamp < this.CACHE_TTL) {
        return cachedData.data;
      }

      // 根据需求，返回指定的医院列表（修正名称）
      const hospitals = [
        "Excel数据导入", // 添加 Excel数据导入 选项
        "黄冈市中心医院（袋鼠）", 
        "黄冈市中心医院（体软）", 
        "黄冈市中医院（体软）", 
        "余干县人民医院（体软）"
      ];

      // 存入缓存
      this.cache.set(cacheKey, { data: hospitals, timestamp: Date.now() });

      this.logger.log(`获取到 ${hospitals.length} 家医院`);
      return hospitals;
    } catch (error) {
      console.error('Error getting hospitals:', error);
      throw new Error(`Failed to get hospitals: ${error.message}`);
    }
  }

  async cancelAssignment(orderIds: string[]): Promise<void> {
    try {
      // 开始事务
      await this.orderRepository.manager.transaction(
        async (transactionalEntityManager) => {
          // 首先获取UUID对应的数字ID
          const getIdsQuery = `
            SELECT ID FROM Orders
            WHERE ID IN (?)
          `;
          
          const idsResult = await transactionalEntityManager.query(getIdsQuery, [orderIds]);
          
          if (!idsResult || idsResult.length === 0) {
            throw new Error(`找不到指定的订单: ${orderIds.join(', ')}`);
          }
          
          const numericIds = idsResult.map(row => row.ID);
          
          this.logger.log(`找到的订单数字ID: ${numericIds.join(', ')}`);
          
          // 先删除建议编辑历史
          const deleteAdviceEditLogQuery = `
            DELETE ael FROM Advice_Edit_Log ael
            INNER JOIN Advice a ON ael.Advice_ID = a.ID
            INNER JOIN Orders o ON a.Customer_ID = o.Customer_ID
            WHERE o.ID IN (?)
          `;

          // 然后删除建议
          const deleteAdviceQuery = `
            DELETE a FROM Advice a
            INNER JOIN Orders o ON a.Customer_ID = o.Customer_ID
            WHERE o.ID IN (?)
          `;

          await transactionalEntityManager.query(deleteAdviceEditLogQuery, [numericIds]);
          await transactionalEntityManager.query(deleteAdviceQuery, [numericIds]);
        },
      );

      this.logger.log(
        `成功取消订单的分配: ${orderIds.join(', ')}`,
      );
    } catch (error) {
      this.logger.error(`取消订单分配失败: ${error.message}`, error.stack);
      throw new Error(`Failed to cancel assignments: ${error.message}`);
    }
  }

  // 执行任意SQL查询的通用方法
  async executeQuery(query: string, params: any[] = []): Promise<any[]> {
    try {
      this.logger.log(`执行SQL查询: ${query.replace(/\s+/g, ' ')}`);
      this.logger.log(`查询参数: ${JSON.stringify(params)}`);
      
      const result = await this.connection.query(query, params);
      
      this.logger.log(`查询结果: ${JSON.stringify(result).substring(0, 200)}${result && result.length > 0 ? '...' : ''}`);
      return result;
    } catch (error) {
      this.logger.error(`查询执行失败: ${error.message}`);
      throw error;
    }
  }

  async getOrderByUUID(uuid: string): Promise<any> {
    try {
      const query = `
        SELECT *
        FROM Orders
        WHERE Order_Code = ?
      `;
      
      const result = await this.orderRepository.query(query, [uuid]);
      
      if (!result || result.length === 0) {
        throw new Error(`未找到UUID为 ${uuid} 的订单`);
      }
      
      return result[0];
    } catch (error) {
      this.logger.error(`通过UUID获取订单失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  // 通过客户ID获取订单信息
  async findByCustomerId(customerId: string): Promise<any[]> {
    try {
      const query = `
        SELECT 
          o.ID,
          o.Customer_ID,
          o.Order_Code,
          o.Order_Time,
          o.Order_Type,
          o.Check_Group_Name,
          o.pkg_name,
          o.hospital_id,
          o.system_id,
          o.api_id,
          c.name AS customer_name,
          c.gender AS customer_gender,
          c.birthday AS customer_birthday,
          c.Customer_Number AS customer_number,
          (SELECT Phone FROM Customer_Phone WHERE Customer_ID = c.ID LIMIT 1) AS customer_phone,
          COALESCE(hsa.name, '-') AS data_source_name,
          (SELECT GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') 
           FROM Order_Summary os 
           JOIN Summary s ON os.SummaryID = s.ID 
           WHERE os.OrderID = o.ID) AS diagnosisNames
        FROM Orders o
        LEFT JOIN Customer c ON o.Customer_ID = c.ID
        LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
        WHERE o.Customer_ID = ?
        ORDER BY o.Order_Time DESC
      `;
      
      return this.orderRepository.query(query, [parseInt(customerId)]);
    } catch (error) {
      this.logger.error(`通过客户ID获取订单失败: ${error.message}`, error.stack);
      throw error;
    }
  }


}