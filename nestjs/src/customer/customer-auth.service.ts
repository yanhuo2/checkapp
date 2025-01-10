import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';

@Injectable()
export class CustomerAuthService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async verifyCustomer(phone: string, password: string): Promise<Customer | null> {
    try {
      // 查找所有匹配phone的客户
      const customers = await this.customerRepository.find({
        where: { phone }
      });

      if (!customers || customers.length === 0) {
        return null;
      }

      // 检查是否有任何一个customer_id的后六位匹配password
      const matchedCustomer = customers.find(customer => {
        const lastSixDigits = customer.customer_id.slice(-6);
        return lastSixDigits === password;
      });

      if (matchedCustomer) {
        // 返回客户信息，但不包含敏感数据
        const { customer_id, ...safeCustomerData } = matchedCustomer;
        return safeCustomerData as Customer;
      }

      return null;
    } catch (error) {
      console.error('Error in verifyCustomer:', error);
      throw error;
    }
  }
} 