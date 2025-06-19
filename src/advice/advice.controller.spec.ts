import { Test, TestingModule } from '@nestjs/testing';
import { AdviceController } from './advice.controller';
import { AdviceService } from './advice.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';
import { Customer } from '../customer/entities/customer.entity';
import { Order } from '../order/entities/order.entity';
import { Review } from '../review/entities/review.entity';
import { ReviewSummary } from '../review-summary/entities/review-summary.entity';
import { Summary } from '../summary/entities/summary.entity';
import { AdviceModule as AdviceModuleEntity } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Prompt } from '../prompt/entities/prompt.entity';
import { Connection } from 'typeorm';

describe('AdviceController', () => {
  let controller: AdviceController;
  let service: AdviceService;

  const mockUser: User = {
    id: 1,
    username: 'testuser',
    password: 'testpassword',
    name: 'Test User',
    phone: '1234567890',
    enable: true,
    group: null,
    campus: null,
    department: null,
    position: null,
    prompts: [],
    reviews: [],
  };

  const mockCustomer: Customer = {
    id: 1,
    customer_id: '1234567890',
    name: 'Test Customer',
    phone: '1234567890',
    gender: 'Male',
    checkinGoals: [],
    orders: [],
    checkinRecords: [],
    assignedAdvices: [],
    givenAdvices: [],
  };

  const mockAdviceModule: AdviceModuleEntity = {
    id: 1,
    name: 'Test Module',
    advices: [],
    adviceTypes: [],
    prompts: [],
  };

  const mockAdviceType: AdviceType = {
    id: 1,
    name: 'Test Type',
    advices: [],
    adviceModules: [],
    prompts: [],
  };

  const mockPrompt: Prompt = {
    id: 1,
    prompt: 'Test Prompt',
    user: mockUser,
    adviceModule: mockAdviceModule,
    adviceType: mockAdviceType,
  };

  const mockAdvice: Advice = {
    id: 1,
    orderID: 'order1',
    adviceModuleId: 1,
    adviceTypeId: 1,
    promptId: 1,
    adviceText: 'Test Advice',
    assignUserId: 1,
    adviceUserId: 1,
    datetime: new Date(),
    enable: true,
    aiCreated: false,
    adviceModule: mockAdviceModule,
    adviceType: mockAdviceType,
    assignUser: mockCustomer,
    adviceUser: mockCustomer,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdviceService,
        {
          provide: getRepositoryToken(Advice),
          useValue: {
            find: jest.fn().mockResolvedValue([mockAdvice]),
            findOne: jest.fn().mockResolvedValue(mockAdvice),
            save: jest.fn().mockResolvedValue(mockAdvice),
            delete: jest.fn().mockResolvedValue({ affected: 1 }),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            find: jest.fn().mockResolvedValue([mockUser]),
            findOne: jest.fn().mockResolvedValue(mockUser),
          },
        },
        {
          provide: getRepositoryToken(Customer),
          useValue: {
            find: jest.fn().mockResolvedValue([mockCustomer]),
            findOne: jest.fn().mockResolvedValue(mockCustomer),
          },
        },
        {
          provide: getRepositoryToken(AdviceModuleEntity),
          useValue: {
            find: jest.fn().mockResolvedValue([mockAdviceModule]),
            findOne: jest.fn().mockResolvedValue(mockAdviceModule),
          },
        },
        {
          provide: getRepositoryToken(AdviceType),
          useValue: {
            find: jest.fn().mockResolvedValue([mockAdviceType]),
            findOne: jest.fn().mockResolvedValue(mockAdviceType),
          },
        },
        {
          provide: getRepositoryToken(Prompt),
          useValue: {
            find: jest.fn().mockResolvedValue([mockPrompt]),
            findOne: jest.fn().mockResolvedValue(mockPrompt),
          },
        },
        {
          provide: getRepositoryToken(Order),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: getRepositoryToken(Review),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: getRepositoryToken(ReviewSummary),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: getRepositoryToken(Summary),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: Connection,
          useValue: {
            createQueryRunner: jest.fn().mockImplementation(() => ({
              connect: jest.fn(),
              startTransaction: jest.fn(),
              commitTransaction: jest.fn(),
              rollbackTransaction: jest.fn(),
              release: jest.fn(),
            })),
            getRepository: jest.fn(),
          },
        },
      ],
      controllers: [AdviceController],
    }).compile();

    controller = module.get<AdviceController>(AdviceController);
    service = module.get<AdviceService>(AdviceService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of advice', async () => {
      const result = [mockAdvice];
      jest
        .spyOn(service, 'findAll')
        .mockImplementation(() => Promise.resolve(result));

      expect(await controller.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single advice', async () => {
      const result = mockAdvice;
      jest
        .spyOn(service, 'findOne')
        .mockImplementation(() => Promise.resolve(result));

      expect(await controller.findOne('1')).toBe(result);
    });
  });

  describe('create', () => {
    it('should create a new advice', async () => {
      const dto = {
        orderID: 'order1',
        adviceModuleId: 1,
        adviceTypeId: 1,
        promptId: 1,
        adviceText: 'New Advice',
        assignUserId: 1,
        adviceUserId: 1,
        enable: true,
        aiCreated: false,
      };
      const result = {
        id: 1,
        ...dto,
        datetime: new Date(),
        adviceModule: mockAdviceModule,
        adviceType: mockAdviceType,
        prompt: mockPrompt,
        assignUser: mockCustomer,
        adviceUser: mockCustomer,
      };
      jest
        .spyOn(service, 'create')
        .mockImplementation(() => Promise.resolve(result));

      expect(await controller.create(dto)).toBe(result);
    });
  });

  describe('update', () => {
    it('should update an existing advice', async () => {
      const id = '1';
      const dto = {
        orderID: 'order1',
        adviceModuleId: 1,
        adviceTypeId: 1,
        promptId: 1,
        adviceText: 'Updated Advice',
        assignUserId: 1,
        adviceUserId: 1,
        enable: true,
        aiCreated: false,
      };
      const result = {
        id: parseInt(id, 10),
        ...dto,
        datetime: new Date(),
        adviceModule: mockAdviceModule,
        adviceType: mockAdviceType,
        prompt: mockPrompt,
        assignUser: mockCustomer,
        adviceUser: mockCustomer,
      };
      jest
        .spyOn(service, 'update')
        .mockImplementation(() => Promise.resolve(result));

      expect(await controller.update(id, dto)).toBe(result);
    });
  });

  describe('remove', () => {
    it('should remove an advice', async () => {
      const id = '1';
      jest.spyOn(service, 'remove').mockImplementation(() => Promise.resolve());

      await controller.remove(id);
      expect(service.remove).toHaveBeenCalledWith(parseInt(id, 10));
    });
  });
});
