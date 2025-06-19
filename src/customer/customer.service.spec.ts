import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CustomerService } from './customer.service';
import { Customer } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

describe('CustomerService', () => {
  let service: CustomerService;
  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerService,
        {
          provide: getRepositoryToken(Customer),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<CustomerService>(CustomerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new customer', async () => {
      const createDto: CreateCustomerDto = {
        customer_id: '123',
        name: 'Test',
        phone: '123456789',
        gender: 'male',
      };

      mockRepository.create.mockReturnValue(createDto);
      mockRepository.save.mockResolvedValue(createDto);

      const result = await service.create(createDto);
      expect(result).toEqual(createDto);
      expect(mockRepository.create).toBeCalledWith(createDto);
      expect(mockRepository.save).toBeCalledWith(createDto);
    });
  });

  describe('update', () => {
    it('should update a customer', async () => {
      const updateDto: UpdateCustomerDto = {
        name: 'Updated Name',
      };
      const customerId = '123';
      const updatedCustomer = {
        customer_id: customerId,
        name: 'Updated Name',
        phone: '123456789',
        gender: 'male',
      };

      mockRepository.update.mockResolvedValue({ affected: 1 });
      mockRepository.findOne.mockResolvedValue(updatedCustomer);

      const result = await service.update(customerId, updateDto);
      expect(result).toEqual(updatedCustomer);
      expect(mockRepository.update).toBeCalledWith(
        { customer_id: customerId },
        updateDto,
      );
      expect(mockRepository.findOne).toBeCalledWith({
        where: { customer_id: customerId },
      });
    });
  });

  describe('findByCustomerId', () => {
    it('should return a customer by id', async () => {
      const customerId = '123';
      const customer = {
        customer_id: customerId,
        name: 'Test',
        phone: '123456789',
        gender: 'male',
      };

      mockRepository.findOne.mockResolvedValue(customer);

      const result = await service.findByCustomerId(customerId);
      expect(result).toEqual(customer);
      expect(mockRepository.findOne).toBeCalledWith({
        where: { customer_id: customerId },
      });
    });
  });

  describe('getCheckinGoalAndAdviceByPhone', () => {
    it('should return customer data with checkin goals and advice', async () => {
      const phone = '123456789';
      const customer = {
        customer_id: '123',
        phone,
        checkinGoals: [],
        assignedAdvices: [],
        givenAdvices: [],
        checkinRecords: [],
      };

      mockRepository.findOne.mockResolvedValue(customer);

      const result = await service.getCheckinGoalAndAdviceByPhone(phone);
      expect(result).toEqual({
        customer_id: customer.customer_id,
        phone: customer.phone,
        checkinGoals: customer.checkinGoals,
        advices: [...customer.assignedAdvices, ...customer.givenAdvices],
        records: customer.checkinRecords,
      });
      expect(mockRepository.findOne).toBeCalledWith({
        where: { phone },
        relations: [
          'checkinGoals',
          'orders',
          'checkinRecords',
          'assignedAdvices',
          'givenAdvices',
        ],
      });
    });

    it('should return null if no customer is found', async () => {
      const phone = '987654321';

      mockRepository.findOne.mockResolvedValue(null);

      const result = await service.getCheckinGoalAndAdviceByPhone(phone);
      expect(result).toBeNull();
      expect(mockRepository.findOne).toBeCalledWith({
        where: { phone },
        relations: [
          'checkinGoals',
          'orders',
          'checkinRecords',
          'assignedAdvices',
          'givenAdvices',
        ],
      });
    });
  });
});
