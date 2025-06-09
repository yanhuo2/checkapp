import {
  Injectable,
  HttpException,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { Customer } from './entities/customer.entity';

export enum AuthResultCode {
  SUCCESS = 200,
  PHONE_NOT_FOUND = 404,
  PASSWORD_INCORRECT = 401,
  SERVER_ERROR = 500,
}

export interface AuthResult {
  code: AuthResultCode;
  message: string;
  data?: Partial<Customer>;
}

@Injectable()
export class CustomerAuthService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly connection: Connection,
  ) {}

  async verifyCustomer(phone: string, password: string): Promise<AuthResult> {
    try {
      // 查找所有匹配phone的客户 - 通过Customer_Phone表关联查询
      const customers = await this.connection.query(`
        SELECT c.* FROM Customer c 
        INNER JOIN Customer_Phone cp ON c.ID = cp.Customer_ID 
        WHERE cp.Phone = ?
      `, [phone]);

      if (!customers || customers.length === 0) {
        return {
          code: AuthResultCode.PHONE_NOT_FOUND,
          message: '手机号码用户不存在',
        };
      }

      // 检查是否有任何一个customerId的后六位匹配password
      const matchedCustomer = customers.find((customer) => {
        const customerNumber = customer.Customer_Number || customer.customerId;
        const lastSixDigits = customerNumber.slice(-6);
        return lastSixDigits === password;
      });

      if (!matchedCustomer) {
        return {
          code: AuthResultCode.PASSWORD_INCORRECT,
          message: '密码错误',
        };
      }

      // 返回客户信息，但不包含敏感数据
      const { Customer_Number, ...safeCustomerData } = matchedCustomer;
      return {
        code: AuthResultCode.SUCCESS,
        message: '认证成功',
        data: safeCustomerData,
      };
    } catch (error) {
      console.error('Error in verifyCustomer:', error);
      return {
        code: AuthResultCode.SERVER_ERROR,
        message: '服务器内部错误',
      };
    }
  }

  async validateCustomer(phone: string, code: string): Promise<any> {
    // 通过Customer_Phone表关联查询客户
    const customerResult = await this.connection.query(`
      SELECT c.* FROM Customer c 
      INNER JOIN Customer_Phone cp ON c.ID = cp.Customer_ID 
      WHERE cp.Phone = ? LIMIT 1
    `, [phone]);

    if (!customerResult || customerResult.length === 0) {
      throw new UnauthorizedException('Customer not found');
    }

    const customer = customerResult[0];

    // 使用客户ID的后6位作为验证码
    const customerNumber = customer.Customer_Number || customer.customerId;
    const lastSixDigits = customerNumber.slice(-6);
    if (code !== lastSixDigits) {
      throw new UnauthorizedException('Invalid code');
    }

    return customer;
  }

  async login(phone: string, code: string): Promise<any> {
    const matchedCustomer = await this.validateCustomer(phone, code);
    if (!matchedCustomer) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { Customer_Number, ...safeCustomerData } = matchedCustomer;
    return safeCustomerData;
  }
}
