import { Test, TestingModule } from '@nestjs/testing';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';

describe('CustomerController', () => {
  let controller: CustomerController;
  let service: CustomerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomerController],
      providers: [
        {
          provide: CustomerService,
          useValue: {
            create: jest.fn(),
            update: jest.fn(),
            findByCustomerId: jest.fn(),
            getCheckinGoalAndAdviceByPhone: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<CustomerController>(CustomerController);
    service = module.get<CustomerService>(CustomerService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /customers', () => {
    it('should create a new customer', async () => {
      const createDto: CreateCustomerDto = {
        customer_id: '123',
        name: 'Test',
        phone: '123456789',
        gender: 'male',
      };
      const result = {
        ...createDto,
        id: 1,
        checkinGoals: [],
        orders: [],
        checkinRecords: [],
        assignedAdvices: [],
        givenAdvices: [],
      };

      jest.spyOn(service, 'create').mockResolvedValue(result);

      expect(await controller.create(createDto)).toBe(result);
      expect(service.create).toBeCalledWith(createDto);
    });
  });

  describe('PATCH /customers/:id', () => {
    it('should update a customer', async () => {
      const updateDto: UpdateCustomerDto = {
        name: 'Updated Name',
      };
      const customerId = '123';
      const result = {
        customer_id: customerId,
        name: 'Updated Name',
        phone: '123456789',
        gender: 'male',
        id: 1,
        checkinGoals: [],
        orders: [],
        checkinRecords: [],
        assignedAdvices: [],
        givenAdvices: [],
      };

      jest.spyOn(service, 'update').mockResolvedValue(result);

      expect(await controller.update(customerId, updateDto)).toBe(result);
      expect(service.update).toBeCalledWith(customerId, updateDto);
    });
  });

  describe('GET /customers/:id', () => {
    it('should return a customer by id', async () => {
      const customerId = '123';
      const result = {
        customer_id: customerId,
        name: 'Test',
        phone: '123456789',
        gender: 'male',
        id: 1,
        checkinGoals: [],
        orders: [],
        checkinRecords: [],
        assignedAdvices: [],
        givenAdvices: [],
      };

      jest.spyOn(service, 'findByCustomerId').mockResolvedValue(result);

      expect(await controller.findOne(customerId)).toBe(result);
      expect(service.findByCustomerId).toBeCalledWith(customerId);
    });
  });

  describe('GET /customers/phone/:phone', () => {
    it('should return customer data with checkin goals and advice', async () => {
      const phone = '123456789';
      const result = {
        customer_id: '123',
        phone,
        checkinGoals: [],
        advices: [],
        records: [],
      };

      jest
        .spyOn(service, 'getCheckinGoalAndAdviceByPhone')
        .mockResolvedValue(result);

      expect(await controller.getCheckinGoalAndAdvice(phone)).toBe(result);
      expect(service.getCheckinGoalAndAdviceByPhone).toBeCalledWith(phone);
    });
  });
});
