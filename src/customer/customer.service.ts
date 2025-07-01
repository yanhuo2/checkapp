import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { Customer, CustomerPhone } from './entities/customer.entity';

@Injectable()
export class CustomerService {
  private readonly logger = new Logger(CustomerService.name);

  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly connection: Connection,
  ) {}

  async create(customer: Partial<Customer>): Promise<Customer> {
    const newCustomer = this.customerRepository.create(customer);
    return this.customerRepository.save(newCustomer);
  }

  async findAll(): Promise<Customer[]> {
    return this.customerRepository.find();
  }

  async findOne(id: number): Promise<Customer> {
    return this.customerRepository.findOne({ where: { ID: id } });
  }

  async findByCustomerNumber(customerNumber: string): Promise<Partial<Customer>> {
    const result = await this.customerRepository.query(
      `SELECT ID, Customer_Number AS customerId FROM Customer WHERE Customer_Number = ?`,
      [customerNumber],
    );
    
    return result && result.length > 0 ? result[0] : null;
  }

  async update(id: number, customer: Partial<Customer>): Promise<Customer> {
    await this.customerRepository.update(id, customer);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.customerRepository.delete(id);
  }

  async getCheckinGoalAndAdviceIdByPhone(phone: string): Promise<any> {
    try {
      const rows = await this.customerRepository.query(
        `SELECT
          c.ID,
          c.Customer_Number,
          cp.Phone AS Customer_Phone,
          am.Name AS Advice_Module_Name,
          at.Name AS Advice_Type_Name,
          a.Advice_Text,
          a.Advice_User_ID,
          a.datetime,
          ct.Name AS Checkin_Type_Name,
          ct.ID AS Checkin_Type_ID
         FROM Customer c
         INNER JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         LEFT JOIN Advice a ON c.ID = a.Customer_ID
         LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
         LEFT JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
         LEFT JOIN Checkin_Type ct ON at.ID = ct.ID
         WHERE cp.Phone = ?`,
        [phone],
      );

      if (!rows || rows.length === 0) {
        return {
          Customer_ID: null,
          Customer_Phone: phone,
          Records: [],
          Advices: [],
          Goals: [],
        };
      }

      const advicesMap = new Map();

      rows.forEach((row) => {
        const {
          Advice_Module_Name,
          Advice_Type_Name,
          Advice_Text,
          Advice_User_ID,
          datetime,
          Checkin_Type_Name,
          Checkin_Type_ID,
        } = row;

        if (Advice_Text && !advicesMap.has(Advice_Text)) {
          advicesMap.set(Advice_Text, {
            Advice_Module_Name,
            Advice_Type_Name,
            Advice_Text,
            Advice_User_ID,
            datetime,
          });
        }
      });

      const advices = Array.from(advicesMap.values());

      const goalRows = await this.customerRepository.query(
        `SELECT
          cg.Quantity,
          cu.Name AS Unit_Name,
          ci.Name AS Interval_Name,
          ct.Name AS Checkin_Type_Name,
          ct.ID AS Checkin_Type_ID,
          cu.ID AS Unit_ID,
          ci.ID AS Interval_ID
         FROM Checkin_Goal cg
         JOIN Customer c ON cg.Customer_ID = c.ID
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         JOIN Checkin_Type ct ON cg.Checkin_Type_ID = ct.ID
         JOIN Checkin_Unit cu ON cg.Unit_ID = cu.ID
         JOIN Checkin_Interval ci ON cg.Interval_ID = ci.ID
         WHERE cp.Phone = ?`,
        [phone],
      );

      const goals = goalRows.map((row) => ({
        Checkin_Type_Name: row.Checkin_Type_Name,
        Quantity: row.Quantity,
        Unit_Name: row.Unit_Name,
        Interval_Name: row.Interval_Name,
        Checkin_Type_ID: row.Checkin_Type_ID,
        Unit_ID: row.Unit_ID,
        Interval_ID: row.Interval_ID,
      }));

      return {
        Customer_ID: rows[0].Customer_Number,
        Customer_Phone: rows[0].Customer_Phone,
        Records: [],
        Advices: advices,
        Goals: goals,
      };
    } catch (err) {
      console.error('Error fetching checkin goal and advice ID:', err.message, err.stack);
      throw err;
    }
  }

  async verifyCustomer(phone: string, password: string): Promise<any> {
    try {
      // 通过Customer_Phone表关联查询客户信息
      const customerQuery = `
        SELECT c.ID, c.name, c.gender, c.status, c.Customer_Number as customerId, cp.Phone as phone
        FROM Customer c
        INNER JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE cp.Phone = ?
      `;
      const customers = await this.customerRepository.query(customerQuery, [phone]);
      
      if (!customers || customers.length === 0) {
        throw new HttpException(
          {
            code: 404,
            message: '用户不存在',
            data: null,
          },
          HttpStatus.NOT_FOUND,
        );
      }
      
      const customer = customers[0];

      // 获取身份证后6位作为密码，并转换为大写
      const correctPassword = customer.customerId.slice(-6).toUpperCase();
      const inputPassword = password.toUpperCase();

      // 验证密码
      if (inputPassword !== correctPassword) {
        throw new HttpException(
          {
            code: 401,
            message: '密码错误',
            data: null,
          },
          HttpStatus.UNAUTHORIZED,
        );
      }

      if (customer.status === 0) {
        throw new HttpException(
          {
            code: 403,
            message: '您的账户尚未获得邀请',
            data: {
              ID: customer.ID,
              name: customer.name,
              phone: customer.phone,
              gender: customer.gender,
              status: customer.status,
            },
          },
          HttpStatus.FORBIDDEN,
        );
      }

      // 获取客户的最新订单和文章URL
      let articleUrl = null;
      try {
        this.logger.log(`开始查询客户 ${customer.ID} 的最新订单`);
        
        // 查询客户最新的订单
        const latestOrderQuery = `
          SELECT o.hospital_id, o.system_id, o.api_id, o.Order_Time
          FROM Orders o 
          WHERE o.Customer_ID = ? 
          ORDER BY o.Order_Time DESC 
          LIMIT 1
        `;
        const latestOrders = await this.customerRepository.query(latestOrderQuery, [customer.ID]);
        
        if (latestOrders && latestOrders.length > 0) {
          const latestOrder = latestOrders[0];
          this.logger.log(`找到最新订单: hospital_id=${latestOrder.hospital_id}, system_id=${latestOrder.system_id}, api_id=${latestOrder.api_id}`);
          
          // 根据订单信息查询对应的文章URL
          const articleUrlQuery = `
            SELECT hsa.article_url
            FROM Hospital_System_Api hsa
            WHERE hsa.hospital_id = ? 
            AND hsa.system_id = ? 
            AND hsa.ID = ?
            AND hsa.article_url IS NOT NULL
            LIMIT 1
          `;
          const articleResults = await this.customerRepository.query(articleUrlQuery, [
            latestOrder.hospital_id,
            latestOrder.system_id,
            latestOrder.api_id
          ]);
          
          if (articleResults && articleResults.length > 0) {
            articleUrl = articleResults[0].article_url;
            this.logger.log(`找到文章URL: ${articleUrl}`);
          } else {
            this.logger.log(`未找到对应的文章URL`);
          }
        } else {
          this.logger.log(`客户 ${customer.ID} 没有订单记录`);
        }
      } catch (error) {
        this.logger.error(`获取文章URL时出错: ${error.message}`, error.stack);
      }

      // 返回用户信息时删除敏感字段
      delete customer.customerId;
      
      // 添加文章URL到返回数据
      customer.articleUrl = articleUrl;
      
      return customer;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        {
          code: 500,
          message: '服务器内部错误',
          data: null,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取客户列表（以客户为维度，每个客户只显示最近一次体检记录）
   */
  async getCustomersByDate(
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
  ): Promise<any> {
    try {
      const startTime = Date.now();
      this.logger.log(`开始查询客户列表，诊断名称: ${diagnosisName}, 时间范围: ${startDate || '不限'} - ${endDate}`);

      // 构建基础WHERE条件
      let whereConditions = [];
      let queryParams = [];

      // 时间筛选条件
      if (startDate) {
        whereConditions.push('DATE(latest_order.Order_Time) BETWEEN DATE(?) AND DATE(?)');
        queryParams.push(startDate, endDate);
      } else {
        whereConditions.push('DATE(latest_order.Order_Time) <= DATE(?)');
        queryParams.push(endDate);
      }

      // 模块筛选条件
      if (moduleId) {
        whereConditions.push(`EXISTS (
          SELECT 1 FROM Advice a 
          WHERE a.Customer_ID = c.ID 
          AND a.Advice_Module_ID = ? 
          AND a.datetime = (SELECT MAX(datetime) FROM Advice a2 WHERE a2.Customer_ID = a.Customer_ID)
        )`);
        queryParams.push(moduleId);
      }

      // 医生筛选条件
      if (doctorId) {
        whereConditions.push(`EXISTS (
          SELECT 1 FROM Advice a 
          WHERE a.Customer_ID = c.ID 
          AND a.Advice_User_ID = ? 
          AND a.datetime = (SELECT MAX(datetime) FROM Advice a2 WHERE a2.Customer_ID = a.Customer_ID)
        )`);
        queryParams.push(doctorId);
      }

      // 客户姓名筛选条件
      if (customerName) {
        whereConditions.push('c.name LIKE ?');
        queryParams.push(`%${customerName}%`);
      }

      // 客户电话筛选条件
      if (customerPhone) {
        whereConditions.push('cp.Phone LIKE ?');
        queryParams.push(`%${customerPhone}%`);
      }

      // 订单类型筛选条件
      if (orderType) {
        whereConditions.push('latest_order.Order_Type = ?');
        queryParams.push(orderType);
      }

      // 套餐名称筛选条件
      if (groupName) {
        whereConditions.push('latest_order.Check_Group_Name LIKE ?');
        queryParams.push(`%${groupName}%`);
      }

      // 诊断名称筛选条件
      if (diagnosisName) {
        whereConditions.push(`EXISTS (
          SELECT 1 FROM Order_Summary os2 
          JOIN Summary s2 ON os2.SummaryID = s2.ID 
          WHERE os2.OrderID = latest_order.ID 
          AND s2.diagnosisName LIKE ?
        )`);
        queryParams.push(`%${diagnosisName}%`);
      }

      // 性别筛选条件
      if (gender) {
        whereConditions.push('c.gender = ?');
        queryParams.push(gender);
      }

      // 年龄范围筛选条件
      if (minAge && maxAge) {
        whereConditions.push('TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) >= ? AND TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) <= ?');
        queryParams.push(parseInt(minAge), parseInt(maxAge));
        this.logger.log(`年龄筛选条件: 最小${minAge}岁, 最大${maxAge}岁`);
      }

      // 医院筛选条件
      if (hospitalName) {
        whereConditions.push('hsa.name = ?');
        queryParams.push(hospitalName);
      }

      // 随访状态筛选条件
      if (followupStatus) {
        if (followupStatus === 'pending') {
          whereConditions.push(`EXISTS (
            SELECT 1 FROM Followup f 
            JOIN Followup_Dictionary fd ON f.status_dict_id = fd.id 
            WHERE f.customer_id = c.ID 
            AND fd.category = 'FOLLOWUP_STATUS' 
            AND (fd.code = 'PENDING' OR fd.name = '待随访') 
            AND f.followup_date IS NOT NULL
          )`);
        } else if (followupStatus === 'today') {
          whereConditions.push(`EXISTS (
            SELECT 1 FROM Followup f 
            JOIN Followup_Dictionary fd ON f.status_dict_id = fd.id 
            WHERE f.customer_id = c.ID 
            AND fd.category = 'FOLLOWUP_STATUS' 
            AND (fd.code = 'PENDING' OR fd.name = '待随访') 
            AND f.followup_date = CURDATE()
          )`);
        }
      }

      const whereClause = whereConditions.length > 0 ? 'WHERE ' + whereConditions.join(' AND ') : '';

      // 获取总记录数
      const countStartTime = Date.now();
      const countQuery = `
        SELECT COUNT(DISTINCT c.ID) as total
        FROM Customer c
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN (
          SELECT o.Customer_ID, MAX(o.Order_Time) as max_time
          FROM Orders o
          ${startDate ? 'WHERE DATE(o.Order_Time) BETWEEN DATE(?) AND DATE(?)' : 'WHERE DATE(o.Order_Time) <= DATE(?)'} 
          GROUP BY o.Customer_ID
        ) latest_time ON c.ID = latest_time.Customer_ID
        LEFT JOIN Orders latest_order ON c.ID = latest_order.Customer_ID AND latest_order.Order_Time = latest_time.max_time
        LEFT JOIN Hospital_System_Api hsa ON latest_order.api_id = hsa.ID
        ${whereClause}
      `;

      const countParams = startDate ? [startDate, endDate, ...queryParams] : [endDate, ...queryParams];
      const countResult = await this.customerRepository.query(countQuery, countParams);
      const total = parseInt(countResult[0].total);
      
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

      // 获取分页的客户数据
      const dataStartTime = Date.now();
      
      const dataQuery = `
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
        ),
        DiagnosisSummary AS (
          SELECT 
            o.Customer_ID,
            GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
          FROM Orders o
          LEFT JOIN Order_Summary os ON o.ID = os.OrderID
          LEFT JOIN Summary s ON os.SummaryID = s.ID
          GROUP BY o.Customer_ID
        )
        SELECT 
          c.ID,
          c.ID as Customer_ID,
          c.name,
          cp.Phone as phone,
          c.gender,
          c.birthday,
          c.Customer_Number,
          latest_order.ID as latest_order_id,
          latest_order.Order_Time,
          latest_order.Order_Type,
          latest_order.Check_Group_ID,
          latest_order.Check_Group_Name,
          latest_order.api_id,
          COALESCE(hsa.name, '-') as data_source_name,
          COALESCE(ds.diagnosisNames, '-') as diagnosisNames,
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
            WHERE f.customer_id = c.ID 
              AND f.status_dict_id IN (
                SELECT id FROM Followup_Dictionary 
                WHERE category = 'FOLLOWUP_STATUS' 
                AND (code = 'PENDING' OR name = '待随访')
              )
              AND f.next_followup_date IS NOT NULL
          ) as followup_info
        FROM Customer c
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN (
          SELECT o.Customer_ID, MAX(o.Order_Time) as max_time
          FROM Orders o
          ${startDate ? 'WHERE DATE(o.Order_Time) BETWEEN DATE(?) AND DATE(?)' : 'WHERE DATE(o.Order_Time) <= DATE(?)'} 
          GROUP BY o.Customer_ID
        ) latest_time ON c.ID = latest_time.Customer_ID
        LEFT JOIN Orders latest_order ON c.ID = latest_order.Customer_ID AND latest_order.Order_Time = latest_time.max_time
        LEFT JOIN Hospital_System_Api hsa ON latest_order.api_id = hsa.ID
        LEFT JOIN DiagnosisSummary ds ON c.ID = ds.Customer_ID
        LEFT JOIN LatestAdvice la ON c.ID = la.Customer_ID AND la.rn = 1
        LEFT JOIN Advice_Module am ON la.Advice_Module_ID = am.ID
        LEFT JOIN User u1 ON la.Assign_User_ID = u1.ID AND la.Assign_User_ID IS NOT NULL
        LEFT JOIN User u2 ON la.Advice_User_ID = u2.ID AND la.Advice_User_ID IS NOT NULL
        ${whereClause}
        ORDER BY latest_order.Order_Time DESC, c.ID DESC
        LIMIT ? OFFSET ?
      `;

      const dataParams = [
        ...(startDate ? [startDate, endDate] : [endDate]),
        ...queryParams,
        Number(limit),
        (page - 1) * limit
      ];

      const result = await this.customerRepository.query(dataQuery, dataParams);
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
      console.error('Error in getCustomersByDate:', error);
      this.logger.error(`客户查询失败: ${error.message}`);
      throw error;
    }
  }
}
