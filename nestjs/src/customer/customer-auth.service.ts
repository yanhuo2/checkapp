import {
  Injectable,
  HttpException,
  HttpStatus,
  UnauthorizedException,
  Logger,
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
  private readonly logger = new Logger(CustomerAuthService.name);

  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly connection: Connection,
  ) {}

  async verifyCustomer(phone: string, password: string): Promise<AuthResult> {
    try {
      this.logger.log(`尝试验证手机号: ${phone}`);
      
      // 查找所有匹配phone的客户 - 通过Customer_Phone表关联查询
      const customers = await this.connection.query(
        `SELECT c.*, cp.Phone 
        FROM Customer c 
        INNER JOIN Customer_Phone cp ON c.ID = cp.Customer_ID 
        WHERE cp.Phone = ?`,
        [phone],
      );

      if (!customers || customers.length === 0) {
        this.logger.warn(`未找到手机号为 ${phone} 的客户`);
        return {
          code: AuthResultCode.PHONE_NOT_FOUND,
          message: '手机号码用户不存在',
        };
      }

      this.logger.log(`找到 ${customers.length} 个匹配的客户记录`);

      // 检查是否有任何一个customerId的后六位匹配password
      const matchedCustomer = customers.find((customer) => {
        const customerNumber = customer.Customer_Number || '';
        const lastSixDigits = customerNumber.slice(-6);
        this.logger.debug(`比较密码: ${lastSixDigits} vs ${password}`);
        return lastSixDigits === password;
      });

      if (!matchedCustomer) {
        this.logger.warn(`密码验证失败: ${password}`);
        return {
          code: AuthResultCode.PASSWORD_INCORRECT,
          message: '密码错误',
        };
      }

      this.logger.log(`客户认证成功: ID=${matchedCustomer.ID}`);
      
      // 返回客户信息，但不包含敏感数据
      const { Customer_Number, ...safeCustomerData } = matchedCustomer;
      return {
        code: AuthResultCode.SUCCESS,
        message: '认证成功',
        data: safeCustomerData,
      };
    } catch (error) {
      this.logger.error(`验证客户时出错: ${error.message}`, error.stack);
      return {
        code: AuthResultCode.SERVER_ERROR,
        message: '服务器内部错误',
      };
    }
  }

  async validateCustomer(phone: string, code: string): Promise<any> {
    // 通过Customer_Phone表关联查询客户
    const customerResult = await this.connection.query(
      `SELECT c.*, cp.Phone 
      FROM Customer c 
      INNER JOIN Customer_Phone cp ON c.ID = cp.Customer_ID 
      WHERE cp.Phone = ? LIMIT 1`,
      [phone],
    );

    if (!customerResult || customerResult.length === 0) {
      throw new UnauthorizedException('Customer not found');
    }

    const customer = customerResult[0];

    // 使用客户ID的后6位作为验证码
    const customerNumber = customer.Customer_Number || '';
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
