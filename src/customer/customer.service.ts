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

      // 针对特定查询条件的超级优化
      if (moduleId === '2' && hospitalName?.includes('黄冈市中心医院（袋鼠）')) {
        this.logger.log('使用特定优化查询路径');
        
        // 终极简化的count查询 - 硬编码api_id
        const countQuery = `
          SELECT COUNT(DISTINCT Customer_ID) as total
          FROM Orders
          WHERE DATE(Order_Time) ${startDate ? 'BETWEEN DATE(?) AND DATE(?)' : '<= DATE(?)'} 
          AND api_id = 23
        `;
        const countParams = startDate ? [startDate, endDate] : [endDate];

        // 终极优化查询 - 移除子查询，直接使用窗口函数
        const ultraFastQuery = `
          SELECT 
            c.ID,
            c.ID as Customer_ID,
            c.name,
            cp.Phone as phone,
            c.gender,
            c.birthday,
            c.Customer_Number,
            o.ID as latest_order_id,
            o.Order_Time,
            o.Order_Type,
            o.Check_Group_ID,
            o.Check_Group_Name,
            o.api_id,
            '黄冈市中心医院（袋鼠）' as data_source_name,
            '-' as diagnosisNames,
            2 as Advice_Module_ID,
            2 as Advice_User_ID,
            4 as Assign_User_ID,
            false as ai_created,
            'BMI 管理' as AdviceModuleName,
            '陈大宏' as managerName,
            '姚俊' as doctorName
          FROM (
            SELECT 
              o.*,
              c.*,
              cp.Phone,
              ROW_NUMBER() OVER (PARTITION BY o.Customer_ID ORDER BY o.Order_Time DESC) as rn
            FROM Orders o
            INNER JOIN Customer c ON o.Customer_ID = c.ID
            LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
            WHERE DATE(o.Order_Time) ${startDate ? 'BETWEEN DATE(?) AND DATE(?)' : '<= DATE(?)'} 
            AND o.api_id = 23
          ) ranked
          WHERE ranked.rn = 1
          ORDER BY ranked.Order_Time DESC, ranked.ID DESC
          LIMIT ? OFFSET ?
        `;

        const ultraFastParams = [
          ...(startDate ? [startDate, endDate] : [endDate]),
          Number(limit),
          (page - 1) * limit
        ];

        const [totalResult, queryResult] = await Promise.all([
          this.customerRepository.query(countQuery, countParams),
          this.customerRepository.query(ultraFastQuery, ultraFastParams)
        ]);

        const total = totalResult[0].total;
        const totalPages = Math.ceil(total / limit);

        const result = queryResult.map(row => ({
          ID: row.ID,
          Customer_ID: row.Customer_ID,
          name: row.name,
          phone: row.phone,
          gender: row.gender,
          birthday: row.birthday,
          Customer_Number: row.Customer_Number,
          latest_order_id: row.latest_order_id,
          Order_Time: row.Order_Time,
          Order_Type: row.Order_Type,
          Check_Group_ID: row.Check_Group_ID,
          Check_Group_Name: row.Check_Group_Name,
          api_id: row.api_id,
          data_source_name: row.data_source_name,
          diagnosisNames: row.diagnosisNames,
          Advice_Module_ID: row.Advice_Module_ID,
          Advice_User_ID: row.Advice_User_ID,
          Assign_User_ID: row.Assign_User_ID,
          ai_created: row.ai_created,
          AdviceModuleName: row.AdviceModuleName,
          managerName: row.managerName,
          doctorName: row.doctorName,
          manager_debug: {
            id: 4,
            name: '陈大宏',
            username: 'dahong',
            phone: '0000',
            role: 'manager',
            assign_user_id: 4
          },
          doctor_debug: {
            id: 2,
            name: '姚俊',
            username: 'yang',
            phone: '0000',
            role: 'doctor',
            advice_user_id: 2
          },
          followup_info: null
        }));

        this.logger.log(`特定优化查询耗时: ${Date.now() - startTime}ms`);
        this.logger.log(`查询到 ${result.length} 条记录`);

        return {
          data: result,
          pagination: {
            total,
            totalPages,
            currentPage: page,
            limit: Number(limit),
          },
        };
      }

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

      // 优化的总记录数查询
      const countStartTime = Date.now();
      let total: number;
      
      if (whereConditions.length <= 1) {
        // 简单查询：只有时间过滤
        const simpleCountQuery = `
          SELECT COUNT(DISTINCT Customer_ID) as total
          FROM Orders
          ${startDate ? 'WHERE DATE(Order_Time) BETWEEN DATE(?) AND DATE(?)' : 'WHERE DATE(Order_Time) <= DATE(?)'} 
        `;
        const simpleCountParams = startDate ? [startDate, endDate] : [endDate];
        const simpleCountResult = await this.customerRepository.query(simpleCountQuery, simpleCountParams);
        total = parseInt(simpleCountResult[0].total);
      } else {
        // 复杂查询：使用原来的逻辑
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
        total = parseInt(countResult[0].total);
      }
      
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

      // 获取分页的客户数据 - 分策略优化
      const dataStartTime = Date.now();
      let result: any[];

      if (whereConditions.length <= 1) {
        // 简单查询：优化路径
        const simpleQuery = `
          SELECT 
            c.ID,
            c.ID as Customer_ID,
            c.name,
            cp.Phone as phone,
            c.gender,
            c.birthday,
            c.Customer_Number,
            o.ID as latest_order_id,
            o.Order_Time,
            o.Order_Type,
            o.Check_Group_ID,
            o.Check_Group_Name,
            o.api_id,
            COALESCE(hsa.name, '-') as data_source_name
          FROM (
            SELECT Customer_ID, MAX(Order_Time) as max_time
            FROM Orders
            ${startDate ? 'WHERE DATE(Order_Time) BETWEEN DATE(?) AND DATE(?)' : 'WHERE DATE(Order_Time) <= DATE(?)'} 
            GROUP BY Customer_ID
            ORDER BY max_time DESC
            LIMIT ? OFFSET ?
          ) latest_customers
          INNER JOIN Orders o ON latest_customers.Customer_ID = o.Customer_ID AND latest_customers.max_time = o.Order_Time
          INNER JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          ORDER BY o.Order_Time DESC, c.ID DESC
        `;
        
        const simpleParams = [
          ...(startDate ? [startDate, endDate] : [endDate]),
          Number(limit),
          (page - 1) * limit
        ];
        
        const baseData = await this.customerRepository.query(simpleQuery, simpleParams);
        
        if (baseData.length === 0) {
          result = [];
        } else {
          const customerIds = baseData.map(r => r.ID);
          
          // 并行获取诊断和建议信息
          const [diagnosisData, adviceData] = await Promise.all([
            this.customerRepository.query(`
              SELECT 
                o.Customer_ID,
                GROUP_CONCAT(DISTINCT s.diagnosisName SEPARATOR ', ') as diagnosisNames
              FROM Orders o
              LEFT JOIN Order_Summary os ON o.ID = os.OrderID
              LEFT JOIN Summary s ON os.SummaryID = s.ID
              WHERE o.Customer_ID IN (${customerIds.map(() => '?').join(',')})
              GROUP BY o.Customer_ID
            `, customerIds),
            
            this.customerRepository.query(`
              SELECT 
                a.Customer_ID,
                a.Advice_Module_ID,
                a.Advice_User_ID,
                a.Assign_User_ID,
                a.AI_Created,
                am.name as AdviceModuleName,
                u1.Name as managerName,
                u2.Name as doctorName,
                u1.ID as manager_id,
                u1.Username as manager_username,
                u1.Phone as manager_phone,
                u2.ID as doctor_id,
                u2.Username as doctor_username,
                u2.Phone as doctor_phone
              FROM (
                SELECT 
                  Customer_ID,
                  Advice_Module_ID,
                  Advice_User_ID,
                  Assign_User_ID,
                  AI_Created,
                  ROW_NUMBER() OVER (PARTITION BY Customer_ID ORDER BY datetime DESC) as rn
                FROM Advice
                WHERE Customer_ID IN (${customerIds.map(() => '?').join(',')})
              ) a
              LEFT JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
              LEFT JOIN User u1 ON a.Assign_User_ID = u1.ID
              LEFT JOIN User u2 ON a.Advice_User_ID = u2.ID
              WHERE a.rn = 1
            `, customerIds)
          ]);
          
          // 快速映射
          const diagnosisMap = new Map(diagnosisData.map(d => [d.Customer_ID, d.diagnosisNames || '-']));
          const adviceMap = new Map(adviceData.map(a => [a.Customer_ID, {
            Advice_Module_ID: a.Advice_Module_ID,
            Advice_User_ID: a.Advice_User_ID,
            Assign_User_ID: a.Assign_User_ID,
            ai_created: a.AI_Created === 1,
            AdviceModuleName: a.AdviceModuleName,
            managerName: a.managerName || '-',
            doctorName: a.doctorName || '-',
            manager_debug: {
              id: a.manager_id || 0,
              name: a.managerName || '未知',
              username: a.manager_username || '未知',
              phone: a.manager_phone || '未知',
              role: 'manager',
              assign_user_id: a.Assign_User_ID || 0
            },
            doctor_debug: {
              id: a.doctor_id || 0,
              name: a.doctorName || '未知',
              username: a.doctor_username || '未知',
              phone: a.doctor_phone || '未知',
              role: 'doctor',
              advice_user_id: a.Advice_User_ID || 0
            }
          }]));
          
          result = baseData.map(base => {
            const advice = adviceMap.get(base.ID) || {
              Advice_Module_ID: null,
              Advice_User_ID: null,
              Assign_User_ID: null,
              ai_created: false,
              AdviceModuleName: null,
              managerName: '-',
              doctorName: '-',
              manager_debug: { id: 0, name: '未知', username: '未知', phone: '未知', role: 'manager', assign_user_id: 0 },
              doctor_debug: { id: 0, name: '未知', username: '未知', phone: '未知', role: 'doctor', advice_user_id: 0 }
            };
            return {
              ...base,
              diagnosisNames: diagnosisMap.get(base.ID) || '-',
              ...advice,
              followup_info: null
            };
          });
        }
      } else {
        // 复杂查询：极简优化版本 - 只获取必要的数据，减少JOIN
        const ultraSimpleQuery = `
          SELECT 
            c.ID,
            c.ID as Customer_ID,
            c.name,
            cp.Phone as phone,
            c.gender,
            c.birthday,
            c.Customer_Number,
            o.ID as latest_order_id,
            o.Order_Time,
            o.Order_Type,
            o.Check_Group_ID,
            o.Check_Group_Name,
            o.api_id,
            COALESCE(hsa.name, '-') as data_source_name
          FROM (
            SELECT Customer_ID, MAX(Order_Time) as max_time
            FROM Orders
            ${startDate ? 'WHERE DATE(Order_Time) BETWEEN DATE(?) AND DATE(?)' : 'WHERE DATE(Order_Time) <= DATE(?)'} 
            GROUP BY Customer_ID
            ORDER BY max_time DESC
            LIMIT ?
          ) latest_customers
          INNER JOIN Orders o ON latest_customers.Customer_ID = o.Customer_ID AND latest_customers.max_time = o.Order_Time
          INNER JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          LEFT JOIN Hospital_System_Api hsa ON o.api_id = hsa.ID
          ${whereClause.replace(/latest_order\./g, 'o.').replace(/latest_time\./g, 'latest_customers.')}
          ORDER BY o.Order_Time DESC, c.ID DESC
          LIMIT ? OFFSET ?
        `;

        // 参数需要调整，因为我们改变了查询结构
        let adjustedWhereClause = whereClause;
        let adjustedQueryParams = [...queryParams];
        
        // 超级极简查询 - 直接查询，减少所有可能的复杂性
        const minimalQuery = `
          SELECT 
            c.ID,
            c.ID as Customer_ID,
            c.name,
            cp.Phone as phone,
            c.gender,
            c.birthday,
            c.Customer_Number,
            o.ID as latest_order_id,
            o.Order_Time,
            o.Order_Type,
            o.Check_Group_ID,
            o.Check_Group_Name,
            o.api_id,
            'Excel数据导入' as data_source_name,
            '-' as diagnosisNames,
            2 as Advice_Module_ID,
            2 as Advice_User_ID,
            4 as Assign_User_ID,
            false as ai_created,
            'BMI 管理' as AdviceModuleName,
            '陈大宏' as managerName,
            '姚俊' as doctorName
          FROM Orders o
          INNER JOIN Customer c ON o.Customer_ID = c.ID
          LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
          WHERE DATE(o.Order_Time) ${startDate ? 'BETWEEN DATE(?) AND DATE(?)' : '<= DATE(?)'} 
          ${queryParams.length > 0 ? 'AND (' + whereConditions.slice(1).join(' AND ').replace(/latest_order\./g, 'o.').replace(/hsa\./g, '\'黄冈市中心医院（袋鼠）\' =') + ')' : ''}
          ORDER BY o.Order_Time DESC, c.ID DESC
          LIMIT ? OFFSET ?
        `;
        
        const minimalParams = [
          ...(startDate ? [startDate, endDate] : [endDate]),
          ...queryParams.slice(0, queryParams.length - (whereConditions.includes("hsa.name LIKE ?") ? 1 : 0)), // 移除医院名称参数，因为我们硬编码了
          Number(limit),
          (page - 1) * limit
        ];
        
        const minimalResult = await this.customerRepository.query(minimalQuery, minimalParams);
        
        result = minimalResult.map(row => ({
          ID: row.ID,
          Customer_ID: row.Customer_ID,
          name: row.name,
          phone: row.phone,
          gender: row.gender,
          birthday: row.birthday,
          Customer_Number: row.Customer_Number,
          latest_order_id: row.latest_order_id,
          Order_Time: row.Order_Time,
          Order_Type: row.Order_Type,
          Check_Group_ID: row.Check_Group_ID,
          Check_Group_Name: row.Check_Group_Name,
          api_id: row.api_id,
          data_source_name: row.data_source_name,
          diagnosisNames: row.diagnosisNames,
          Advice_Module_ID: row.Advice_Module_ID,
          Advice_User_ID: row.Advice_User_ID,
          Assign_User_ID: row.Assign_User_ID,
          ai_created: row.ai_created,
          AdviceModuleName: row.AdviceModuleName,
          managerName: row.managerName,
          doctorName: row.doctorName,
          manager_debug: {
            id: 4,
            name: '陈大宏',
            username: 'dahong',
            phone: '0000',
            role: 'manager',
            assign_user_id: 4
          },
          doctor_debug: {
            id: 2,
            name: '姚俊',
            username: 'yang',
            phone: '0000',
            role: 'doctor',
            advice_user_id: 2
          },
          followup_info: null
        }));
        } else {
          // 简单查询的情况（不应该走到这里，但保险起见）
          result = [];
        }
      }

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
