import { Test, TestingModule } from '@nestjs/testing';
import { AdviceController } from './advice.controller';
import { AdviceService } from './advice.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';
import { Customer } from '../customer/entities/customer.entity';
import { Order } from '../order/entities/order.entity';
import { Review } from '../review/entities/review.entity';
import { ReviewSummary } from '../review-summary/entities/review-summary.entity';
import { SummaryEntity } from '../summary/entities/summary.entity';
import { AdviceModuleModule } from '../advice-module/advice-module.module';
import { UserModule } from '../user/user.module';
import { OrderModule } from '../order/order.module';
import { ReviewModule } from '../review/review.module';
import { ReviewSummaryModule } from '../review-summary/review-summary.module';
import { SummaryModule } from '../summary/summary.module';
import { Prompt } from '../prompt/entities/prompt.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';

describe('AdviceController', () => {
  let controller: AdviceController;
  let service: AdviceService;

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

  const mockAdviceModule: AdviceModuleModule = {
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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({ type: 'sqlite', database: ':memory:' }),
        TypeOrmModule.forFeature([Advice, User, Order, Review, ReviewSummary, SummaryEntity]),
        AdviceModuleModule,
        UserModule,
        OrderModule,
        ReviewModule,
        ReviewSummaryModule,
        SummaryModule,
      ],
      controllers: [AdviceController],
      providers: [AdviceService],
    }).compile();

    controller = module.get<AdviceController>(AdviceController);
    service = module.get<AdviceService>(AdviceService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
    it('should return an array of advice', async () => {
      const result = [
        {
          id: 1,
          orderID: 'order1',
          adviceModuleID: 1,
          adviceTypeID: 1,
          promptID: 1,
          adviceText: 'Advice 1',
          assignUserID: 1,
          adviceUserID: 1,
          datetime: new Date(),
          enable: true,
          aiCreated: false,
          adviceModule: mockAdviceModule,
          adviceType: mockAdviceType,
          prompt: mockPrompt,
          assignUser: mockCustomer,
          adviceUser: mockCustomer,
          promptId: 1,
        },
        {
          id: 2,
          orderID: 'order2',
          adviceModuleID: 2,
          adviceTypeID: 2,
          promptID: 2,
          adviceText: 'Advice 2',
          assignUserID: 2,
          adviceUserID: 2,
          datetime: new Date(),
          enable: true,
          aiCreated: false,
          adviceModule: mockAdviceModule,
          adviceType: mockAdviceType,
          prompt: mockPrompt,
          assignUser: mockCustomer,
          adviceUser: mockCustomer,
          promptId: 2,
        },
      ];
      jest.spyOn(service, 'findAll').mockImplementation(() => Promise.resolve(result));

      expect(await controller.findAll()).toBe(result);
    });
  });

  describe('findOne', () => {
    it('should return a single advice', async () => {
      const result = {
        id: 1,
        orderID: 'order1',
        adviceModuleID: 1,
        adviceTypeID: 1,
        promptID: 1,
        adviceText: 'Advice 1',
        assignUserID: 1,
        adviceUserID: 1,
        datetime: new Date(),
        enable: true,
        aiCreated: false,
        adviceModule: mockAdviceModule,
        adviceType: mockAdviceType,
        prompt: mockPrompt,
        assignUser: mockCustomer,
        adviceUser: mockCustomer,
        promptId: 1,
      };
      jest.spyOn(service, 'findOne').mockImplementation(() => Promise.resolve(result));

      expect(await controller.findOne('1')).toBe(result);
    });
  });

  describe('create', () => {
    it('should create a new advice', async () => {
      const dto = {
        orderID: 'order1',
        adviceModuleID: 1,
        adviceTypeID: 1,
        promptID: 1,
        adviceText: 'New Advice',
        assignUserID: 1,
        adviceUserID: 1,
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
        promptId: 1,
      };
      jest.spyOn(service, 'create').mockImplementation(() => Promise.resolve(result));

      expect(await controller.create(dto)).toBe(result);
    });
  });

  describe('update', () => {
    it('should update an existing advice', async () => {
      const id = '1';
      const dto = {
        orderID: 'order1',
        adviceModuleID: 1,
        adviceTypeID: 1,
        promptID: 1,
        adviceText: 'Updated Advice',
        assignUserID: 1,
        adviceUserID: 1,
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
        promptId: 1,
      };
      jest.spyOn(service, 'update').mockImplementation(() => Promise.resolve(result));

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
