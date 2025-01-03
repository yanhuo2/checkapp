import { Test, TestingModule } from '@nestjs/testing';
import { AdviceService } from './advice.service';
import { getRepositoryToken, TypeOrmModule } from '@nestjs/typeorm';
import { Repository, DeleteResult } from 'typeorm';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';
import { Group } from '../groups/entities/group.entity';
import { Campus } from '../campus/entities/campus.entity';
import { Department } from '../department/entities/department.entity';
import { Position } from '../position/entities/position.entity';
import { Customer } from '../customer/entities/customer.entity';
import { AdviceModule } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Prompt } from '../prompt/entities/prompt.entity';
import { Order } from '../order/entities/order.entity';
import { Review } from '../review/entities/review.entity';
import { ReviewSummary } from '../review-summary/entities/review-summary.entity';
import { SummaryEntity } from '../summary/entities/summary.entity';
import { CheckinGoal } from '../checkin-goal/entities/checkin-goal.entity';
import { CheckinType } from '../checkin-type/entities/checkin-type.entity';
import { CheckinInterval } from '../checkin-interval/entities/checkin-interval.entity';
import { CheckinUnit } from '../checkin-unit/entities/checkin-unit.entity';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { SummaryExam } from '../summary-exam/entities/summary-exam.entity';
import { Exam } from '../exam/entities/exam.entity';

describe('AdviceService', () => {
  let service: AdviceService;
  let repository: Repository<Advice>;

  const mockUser: User = {
    id: 1,
    username: 'testuser',
    password: 'testpassword',
    name: 'Test User',
    phone: '1234567890',
    group: { id: 1, name: 'Test Group' } as any,
    campus: { id: 1, name: 'Test Campus' } as any,
    department: { id: 1, name: 'Test Department' } as any,
    position: { id: 1, name: 'Test Position' } as any,
    enable: true,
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

  const mockAdviceModule: AdviceModule = {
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
    user: mockUser,
    adviceModule: mockAdviceModule,
    adviceType: mockAdviceType,
    prompt: 'Test Prompt',
  };

  const mockAdvice: Advice = {
    id: 1,
    orderID: 'order1',
    adviceModule: mockAdviceModule,
    adviceType: mockAdviceType,
    promptId: 1,
    adviceText: 'Test Advice',
    datetime: new Date(),
    enable: true,
    aiCreated: false,
    assignUser: mockCustomer,
    adviceUser: mockCustomer,
  };

  beforeEach(async () => {
const module: TestingModule = await Test.createTestingModule({
  imports: [
TypeOrmModule.forRoot({
  type: 'sqlite',
  database: ':memory:',
  entities: [Advice, User, Customer, AdviceModule, AdviceType, Prompt, Order, Review, ReviewSummary, SummaryEntity, Group, Campus, Department, Position, CheckinGoal, CheckinType, CheckinInterval, CheckinUnit, CheckinRecord, SummaryExam, Exam],
  synchronize: true,
  dropSchema: true,
  logging: true, // 增加日志输出
}),
    TypeOrmModule.forFeature([Advice, User, Customer, AdviceModule, AdviceType, Prompt, Order, Review, ReviewSummary, SummaryEntity]),
  ],
  providers: [
    AdviceService,
    {
      provide: getRepositoryToken(Advice),
      useValue: {
        find: jest.fn().mockResolvedValue([mockAdvice]),
        findOne: jest.fn().mockResolvedValue(mockAdvice),
        save: jest.fn().mockResolvedValue(mockAdvice),
        delete: jest.fn().mockResolvedValue({ affected: 1, raw: [] }),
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
      provide: getRepositoryToken(AdviceModule),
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
      provide: getRepositoryToken(SummaryEntity),
      useValue: {
        find: jest.fn().mockResolvedValue([]),
        findOne: jest.fn().mockResolvedValue(null),
      },
    },
  ],
}).compile();

    service = module.get<AdviceService>(AdviceService);
    const adviceRepositoryToken = getRepositoryToken(Advice);
console.log('Advice Repository Token:', adviceRepositoryToken);
repository = module.get(adviceRepositoryToken) as Repository<Advice>;
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of advice', async () => {
      const result = [mockAdvice];
      jest.spyOn(repository, 'find').mockImplementation(() => Promise.resolve(result));

      expect(await service.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single advice', async () => {
      const result = mockAdvice;
      jest.spyOn(repository, 'findOne').mockImplementation(() => Promise.resolve(result));

      expect(await service.findOne(1)).toBe(result);
    });
  });

  describe('create', () => {
    it('should create a new advice', async () => {
      const dto = {
        orderID: 'order1',
        adviceModuleID: 1,
        adviceTypeID: 1,
        promptId: 1,
        adviceText: 'New Advice',
        assignUser: mockCustomer,
        adviceUser: mockCustomer,
        enable: true,
        aiCreated: false,
      };
      const result = {
        id: 1,
        ...dto,
        datetime: new Date(),
        adviceModule: mockAdviceModule,
        adviceType: mockAdviceType,
        assignUser: mockCustomer,
        adviceUser: mockCustomer,
      };
      jest.spyOn(repository, 'save').mockImplementation(() => Promise.resolve(result));

      expect(await service.create(dto)).toBe(result);
    });
  });

  describe('update', () => {
    it('should update an existing advice', async () => {
      const id = 1;
      const dto = {
        orderID: 'order1',
        adviceModuleID: 1,
        adviceTypeID: 1,
        promptId: 1,
        adviceText: 'Updated Advice',
        assignUser: mockCustomer,
        adviceUser: mockCustomer,
        enable: true,
        aiCreated: false,
      };
      const result = {
        id,
        ...dto,
        datetime: new Date(),
        adviceModule: mockAdviceModule,
        adviceType: mockAdviceType,
        assignUser: mockCustomer,
        adviceUser: mockCustomer,
      };
      jest.spyOn(repository, 'findOne').mockImplementation(() => Promise.resolve(mockAdvice));
      jest.spyOn(repository, 'save').mockImplementation(() => Promise.resolve(result));

      expect(await service.update(id, dto)).toBe(result);
    });
  });

  describe('remove', () => {
    it('should remove an advice', async () => {
      const id = 1;
      const deleteResult: DeleteResult = { affected: 1, raw: [] };
      jest.spyOn(repository, 'delete').mockImplementation(() => Promise.resolve(deleteResult));

      await service.remove(id);
      expect(repository.delete).toHaveBeenCalledWith(id);
    });
  });
});
