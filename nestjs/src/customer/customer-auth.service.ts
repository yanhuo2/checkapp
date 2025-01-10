import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';

export enum AuthResultCode {
  SUCCESS = 200,
  PHONE_NOT_FOUND = 404,
  PASSWORD_INCORRECT = 401,
  SERVER_ERROR = 500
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
  ) {}

  async verifyCustomer(phone: string, password: string): Promise<AuthResult> {
    try {
      // 查找所有匹配phone的客户
      const customers = await this.customerRepository.find({
        where: { phone }
      });

      if (!customers || customers.length === 0) {
        return {
          code: AuthResultCode.PHONE_NOT_FOUND,
          message: '手机号码用户不存在'
        };
      }

      // 检查是否有任何一个customer_id的后六位匹配password
      const matchedCustomer = customers.find(customer => {
        const lastSixDigits = customer.customer_id.slice(-6);
        return lastSixDigits === password;
      });

      if (!matchedCustomer) {
        return {
          code: AuthResultCode.PASSWORD_INCORRECT,
          message: '密码错误'
        };
      }

      // 返回客户信息，但不包含敏感数据
      const { customer_id, ...safeCustomerData } = matchedCustomer;
      return {
        code: AuthResultCode.SUCCESS,
        message: '认证成功',
        data: safeCustomerData
      };

    } catch (error) {
      console.error('Error in verifyCustomer:', error);
      return {
        code: AuthResultCode.SERVER_ERROR,
        message: '服务器内部错误'
      };
    }
  }
} 