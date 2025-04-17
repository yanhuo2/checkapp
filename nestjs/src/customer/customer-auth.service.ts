import {
  Injectable,
  HttpException,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
  ) {}

  async verifyCustomer(phone: string, password: string): Promise<AuthResult> {
    try {
      // 查找所有匹配phone的客户
      const customers = await this.customerRepository.find({
        where: { phone },
      });

      if (!customers || customers.length === 0) {
        return {
          code: AuthResultCode.PHONE_NOT_FOUND,
          message: '手机号码用户不存在',
        };
      }

      // 检查是否有任何一个customerId的后六位匹配password
      const matchedCustomer = customers.find((customer) => {
        const lastSixDigits = customer.customerId.slice(-6);
        return lastSixDigits === password;
      });

      if (!matchedCustomer) {
        return {
          code: AuthResultCode.PASSWORD_INCORRECT,
          message: '密码错误',
        };
      }

      // 返回客户信息，但不包含敏感数据
      const { customerId, ...safeCustomerData } = matchedCustomer;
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

  async validateCustomer(phone: string, code: string): Promise<Customer> {
    const customer = await this.customerRepository.findOne({
      where: { phone },
    });

    if (!customer) {
      throw new UnauthorizedException('Customer not found');
    }

    // 使用客户ID的后6位作为验证码
    const lastSixDigits = customer.customerId.slice(-6);
    if (code !== lastSixDigits) {
      throw new UnauthorizedException('Invalid code');
    }

    return customer;
  }

  async login(phone: string, code: string): Promise<Partial<Customer>> {
    const matchedCustomer = await this.validateCustomer(phone, code);
    if (!matchedCustomer) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { customerId, ...safeCustomerData } = matchedCustomer;
    return safeCustomerData;
  }
}
