import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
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
         JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
         JOIN Orders o ON c.ID = o.Customer_ID
         JOIN Order_Review or_rev ON o.ID = or_rev.OrderID
         JOIN Review r ON or_rev.ReviewID = r.ID
         JOIN Advice a ON o.ID = a.OrderID
         JOIN Advice_Module am ON a.Advice_Module_ID = am.ID
         JOIN Advice_Type at ON a.Advice_Type_ID = at.ID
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

        if (!advicesMap.has(Advice_Text)) {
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
      // 使用Customer_Phone表关联查询客户信息
      const customerQuery = `
        SELECT c.ID, c.name, c.gender, c.status, c.Customer_Number as customerId, cp.Phone as phone
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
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

      // 返回用户信息时删除敏感字段
      delete customer.customerId;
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
}
