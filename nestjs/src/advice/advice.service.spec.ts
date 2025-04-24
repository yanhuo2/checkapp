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

  const mockGroup: Group = {
    id: 1,
    name: 'Test Group',
  };

  const mockCampus: Campus = {
    id: 1,
    name: 'Test Campus',
    group: mockGroup,
    departments: [],
  };

  const mockDepartment: Department = {
    id: 1,
    name: 'Test Department',
    campusId: 1,
  };

  const mockPosition: Position = {
    id: 1,
    name: 'Test Position',
  };

  const mockUser: User = {
    id: 1,
    username: 'testuser',
    password: 'testpassword',
    name: 'Test User',
    phone: '1234567890',
    enable: true,
    group: mockGroup,
    campus: mockCampus,
    department: mockDepartment,
    position: mockPosition,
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
    prompt: 'Test Prompt',
    user: mockUser,
    adviceModule: mockAdviceModule,
    adviceType: mockAdviceType,
  };

  const mockAdvice: Advice = {
    id: 1,
    orderID: 'order1',
    promptId: 1,
    adviceText: 'Updated Advice',
    datetime: new Date('2025-01-03T09:36:25.114Z'),
    enable: true,
    aiCreated: false,
    adviceModuleId: 1,
    adviceTypeId: 1,
    assignUserId: 1,
    adviceUserId: 1,
    adviceModule: mockAdviceModule,
    adviceType: mockAdviceType,
    assignUser: mockCustomer,
    adviceUser: mockCustomer,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'mysql',
          host: 'localhost',
          port: 3306,
          username: 'root',
          password: '',
          database: 'test_db',
          entities: [
            Advice,
            User,
            Customer,
            AdviceModule,
            AdviceType,
            Prompt,
            Order,
            Review,
            ReviewSummary,
            SummaryEntity,
            Group,
            Campus,
            Department,
            Position,
            CheckinGoal,
            CheckinType,
            CheckinInterval,
            CheckinUnit,
            CheckinRecord,
            SummaryExam,
            Exam,
          ],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([
          Advice,
          User,
          Customer,
          AdviceModule,
          AdviceType,
          Prompt,
          Order,
          Review,
          ReviewSummary,
          SummaryEntity,
          CheckinGoal,
          CheckinType,
          CheckinInterval,
          CheckinUnit,
          CheckinRecord,
          SummaryExam,
          Exam,
        ]),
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
        {
          provide: getRepositoryToken(CheckinGoal),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: getRepositoryToken(CheckinType),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: getRepositoryToken(CheckinInterval),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: getRepositoryToken(CheckinUnit),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: getRepositoryToken(CheckinRecord),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: getRepositoryToken(SummaryExam),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            findOne: jest.fn().mockResolvedValue(null),
          },
        },
        {
          provide: getRepositoryToken(Exam),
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
      jest
        .spyOn(repository, 'find')
        .mockImplementation(() => Promise.resolve(result));

      expect(await service.findAll()).toStrictEqual(result);
    });
  });

  describe('findOne', () => {
    it('should return a single advice', async () => {
      const result = mockAdvice;
      jest
        .spyOn(repository, 'findOne')
        .mockImplementation(() => Promise.resolve(result));

      expect(await service.findOne(1)).toBe(result);
    });
  });

  describe('create', () => {
    it('should create a new advice', async () => {
      const dto = {
        orderID: 'order1',
        promptId: 1,
        adviceText: 'Updated Advice',
        adviceModuleId: 1,
        adviceTypeId: 1,
        assignUserId: 1,
        adviceUserId: 1,
        enable: true,
        aiCreated: false,
      };
      const savedAdvice = {
        ...dto,
        id: 1,
        datetime: new Date(),
        adviceModule: mockAdviceModule,
        adviceType: mockAdviceType,
        assignUser: mockCustomer,
        adviceUser: mockCustomer,
      };

      const populatedAdvice = {
        ...savedAdvice,
        id: 1,
        datetime: new Date('2025-01-03T09:36:25.114Z'),
        adviceText: 'Updated Advice',
        adviceModule: {
          id: 1,
          name: 'Test Module',
          advices: [],
          adviceTypes: [],
          prompts: [],
        },
        adviceType: {
          id: 1,
          name: 'Test Type',
          advices: [],
          adviceModules: [],
          prompts: [],
        },
        assignUser: {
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
        },
        adviceUser: {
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
        },
      };

      jest
        .spyOn(repository, 'findOne')
        .mockImplementationOnce(() => Promise.resolve(null)) // first call for existing advice check
        .mockImplementationOnce(() => Promise.resolve(populatedAdvice)); // second call for populated result

      jest.spyOn(repository, 'save').mockImplementation((advice) =>
        Promise.resolve({
          ...mockAdvice,
          ...advice,
          id: 1,
          datetime: new Date('2025-01-03T09:36:25.114Z'),
          adviceModule: mockAdviceModule,
          adviceType: mockAdviceType,
          assignUser: mockCustomer,
          adviceUser: mockCustomer,
          adviceText: 'Updated Advice',
        }),
      );

      expect(await service.create(dto)).toStrictEqual(populatedAdvice);
    });
  });

  describe('update', () => {
    it('should update an existing advice', async () => {
      const id = 1;
      const dto = {
        orderID: 'order1',
        promptId: 1,
        adviceText: 'Updated Advice',
        adviceModuleId: 1,
        adviceTypeId: 1,
        assignUserId: 1,
        adviceUserId: 1,
        enable: true,
        aiCreated: false,
      };
      const updatedAdvice = {
        ...mockAdvice,
        ...dto,
      };

      const populatedAdvice = {
        ...updatedAdvice,
        id: 1,
        datetime: new Date('2025-01-03T09:36:25.114Z'),
        adviceText: 'Updated Advice',
        adviceModule: {
          id: 1,
          name: 'Test Module',
          advices: [],
          adviceTypes: [],
          prompts: [],
        },
        adviceType: {
          id: 1,
          name: 'Test Type',
          advices: [],
          adviceModules: [],
          prompts: [],
        },
        assignUser: {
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
        },
        adviceUser: {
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
        },
      };

      jest
        .spyOn(repository, 'findOne')
        .mockImplementationOnce(() => Promise.resolve(mockAdvice)) // first call for existing advice
        .mockImplementationOnce(() => Promise.resolve(populatedAdvice)); // second call for populated result

      jest.spyOn(repository, 'save').mockImplementation((advice) =>
        Promise.resolve({
          ...mockAdvice,
          ...advice,
          id: 1,
          datetime: new Date('2025-01-03T09:36:25.114Z'),
          adviceModule: mockAdviceModule,
          adviceType: mockAdviceType,
          assignUser: mockCustomer,
          adviceUser: mockCustomer,
          adviceText: 'Updated Advice',
        }),
      );

      expect(await service.update(id, dto)).toStrictEqual(populatedAdvice);
    });
  });

  describe('remove', () => {
    it('should remove an advice', async () => {
      const id = 1;
      const deleteResult: DeleteResult = { affected: 1, raw: [] };
      jest
        .spyOn(repository, 'delete')
        .mockImplementation(() => Promise.resolve(deleteResult));

      const result = await service.remove(id);
      expect(result).toEqual(deleteResult);
    });
  });
});
