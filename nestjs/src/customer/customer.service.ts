import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
  ) {}

  async create(createCustomerDto: CreateCustomerDto): Promise<Customer> {
    const customer = this.customerRepository.create(createCustomerDto);
    return this.customerRepository.save(customer);
  }

  async update(customerId: string, updateCustomerDto: UpdateCustomerDto): Promise<Customer> {
    await this.customerRepository.update({ customer_id: customerId }, updateCustomerDto);
    return this.findByCustomerId(customerId);
  }

  async findByCustomerId(customerId: string): Promise<Customer> {
    return this.customerRepository.findOne({ where: { customer_id: customerId } });
  }

  async getCheckinGoalAndAdviceByPhone(phone: string): Promise<any> {
    const customer = await this.customerRepository.findOne({ 
      where: { phone },
      relations: [
        'checkinGoals',
        'orders',
        'checkinRecords',
        'assignedAdvices',
        'givenAdvices'
      ]
    });

    if (!customer) {
      return null;
    }

    return {
      customer_id: customer.customer_id,
      phone: customer.phone,
      checkinGoals: customer.checkinGoals,
      advices: [...customer.assignedAdvices, ...customer.givenAdvices],
      records: customer.checkinRecords
    };
  }
}
