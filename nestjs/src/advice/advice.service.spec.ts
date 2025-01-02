import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AdviceService } from './advice.service';
import { Advice } from './entities/advice.entity';
import { User } from '../user/entities/user.entity';
import { AdviceModule } from '../advice-module/entities/advice-module.entity';
import { AdviceType } from '../advice-type/entities/advice-type.entity';
import { Order } from '../order/entities/order.entity';
import { Connection } from 'typeorm';
import { UpdateResult } from 'typeorm';
import { DeleteResult } from 'typeorm';
import { SelectQueryBuilder } from 'typeorm';

describe('AdviceService', () => {
  let service: AdviceService;
  let adviceRepository: Repository<Advice>;
  let userRepository: Repository<User>;
  let adviceModuleRepository: Repository<AdviceModule>;
  let adviceTypeRepository: Repository<AdviceType>;
  let orderRepository: Repository<Order>;
  let connection: Connection;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdviceService,
        {
          provide: getRepositoryToken(Advice),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
            query: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(AdviceModule),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(AdviceType),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Order),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: Connection,
          useValue: {
            createQueryRunner: jest.fn().mockReturnValue({
              connect: jest.fn(),
              startTransaction: jest.fn(),
              manager: {
                save: jest.fn(),
                remove: jest.fn(),
              },
              commitTransaction: jest.fn(),
              rollbackTransaction: jest.fn(),
              release: jest.fn(),
            }),
          },
        },
      ],
    }).compile();

    service = module.get<AdviceService>(AdviceService);
    adviceRepository = module.get<Repository<Advice>>(getRepositoryToken(Advice));
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    adviceModuleRepository = module.get<Repository<AdviceModule>>(getRepositoryToken(AdviceModule));
    adviceTypeRepository = module.get<Repository<AdviceType>>(getRepositoryToken(AdviceType));
    orderRepository = module.get<Repository<Order>>(getRepositoryToken(Order));
    connection = module.get<Connection>(Connection);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new advice', async () => {
      const mockAdvice = new Advice();
      mockAdvice.id = 1;
      mockAdvice.orderID = '123';
      mockAdvice.adviceModule = { id: 1 } as any;
      mockAdvice.adviceType = { id: 1 } as any;
      mockAdvice.promptId = 1;
      mockAdvice.adviceText = 'Test advice';
      mockAdvice.assignUser = { id: 1 } as any;
      mockAdvice.adviceUser = { id: 1 } as any;

      jest.spyOn(adviceRepository, 'findOne').mockResolvedValueOnce(undefined);
      jest.spyOn(adviceRepository, 'create').mockReturnValue(mockAdvice);
      jest.spyOn(adviceRepository, 'save').mockResolvedValue(mockAdvice);

      const result = await service.create(mockAdvice);
      expect(result).toEqual(mockAdvice);
      expect(adviceRepository.findOne).toHaveBeenCalledWith({ where: { orderID: mockAdvice.orderID } });
      expect(adviceRepository.create).toHaveBeenCalledWith(mockAdvice);
      expect(adviceRepository.save).toHaveBeenCalledWith(mockAdvice);
    });
  });

  describe('findAll', () => {
    it('should return an array of advice', async () => {
      const mockAdvices = [
        new Advice(),
        new Advice(),
      ];
      mockAdvices[0].id = 1;
      mockAdvices[0].orderID = '123';
      mockAdvices[0].adviceModule = { id: 1 } as any;
      mockAdvices[0].adviceType = { id: 1 } as any;
      mockAdvices[0].promptId = 1;
      mockAdvices[0].adviceText = 'Test advice 1';
      mockAdvices[0].assignUser = { id: 1 } as any;
      mockAdvices[0].adviceUser = { id: 1 } as any;

      mockAdvices[1].id = 2;
      mockAdvices[1].orderID = '456';
      mockAdvices[1].adviceModule = { id: 2 } as any;
      mockAdvices[1].adviceType = { id: 2 } as any;
      mockAdvices[1].promptId = 2;
      mockAdvices[1].adviceText = 'Test advice 2';
      mockAdvices[1].assignUser = { id: 2 } as any;
      mockAdvices[1].adviceUser = { id: 2 } as any;

      jest.spyOn(adviceRepository, 'find').mockResolvedValue(mockAdvices);

      const result = await service.findAll();
      expect(result).toEqual(mockAdvices);
      expect(adviceRepository.find).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a single advice', async () => {
      const mockAdvice = new Advice();
      mockAdvice.id = 1;
      mockAdvice.orderID = '123';
      mockAdvice.adviceModule = { id: 1 } as any;
      mockAdvice.adviceType = { id: 1 } as any;
      mockAdvice.promptId = 1;
      mockAdvice.adviceText = 'Test advice';
      mockAdvice.assignUser = { id: 1 } as any;
      mockAdvice.adviceUser = { id: 1 } as any;

      jest.spyOn(adviceRepository, 'findOneBy').mockResolvedValue(mockAdvice);

      const result = await service.findOne(1);
      expect(result).toEqual(mockAdvice);
      expect(adviceRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });
  });

  describe('update', () => {
    it('should update an advice', async () => {
      const mockAdvice = new Advice();
      mockAdvice.id = 1;
      mockAdvice.orderID = '123';
      mockAdvice.adviceModule = { id: 1 } as any;
      mockAdvice.adviceType = { id: 1 } as any;
      mockAdvice.promptId = 1;
      mockAdvice.adviceText = 'Updated advice';
      mockAdvice.assignUser = { id: 1 } as any;
      mockAdvice.adviceUser = { id: 1 } as any;

      jest.spyOn(adviceRepository, 'update').mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] } as UpdateResult);

      const result = await service.update(1, mockAdvice);
      expect(result).toEqual({ affected: 1 });
      expect(adviceRepository.update).toHaveBeenCalledWith(1, mockAdvice);
    });
  });

  describe('remove', () => {
    it('should remove an advice', async () => {
      jest.spyOn(adviceRepository, 'delete').mockResolvedValue({ affected: 1, raw: [] } as DeleteResult);

      const result = await service.remove(1);
      expect(result).toEqual({ affected: 1 });
      expect(adviceRepository.delete).toHaveBeenCalledWith(1);
    });
  });

  describe('getByOrderID', () => {
    it('should return advice by OrderID', async () => {
      const mockAdvices = [
        {
          id: 1,
          orderID: '123',
          adviceModuleId: 1,
          adviceModuleName: 'Module 1',
          adviceTypeId: 1,
          adviceTypeName: 'Type 1',
          promptId: 1,
          adviceText: 'Test advice 1',
          assignUserId: 1,
          assignUserName: 'User 1',
          adviceUserId: 1,
          adviceUserName: 'User 1',
        },
      ];

      jest.spyOn(adviceRepository, 'createQueryBuilder').mockImplementation(() => {
        const mockQueryBuilder: SelectQueryBuilder<Advice> = {
          leftJoinAndSelect: jest.fn().mockReturnThis(),
          where: jest.fn().mockReturnThis(),
          getMany: jest.fn().mockResolvedValue([
            {
              id: 1,
              orderID: '123',
              adviceModule: { id: 1, name: 'Module 1' },
              adviceType: { id: 1, name: 'Type 1' },
              promptId: 1,
              adviceText: 'Test advice 1',
              assignUser: { id: 1, name: 'User 1' },
              adviceUser: { id: 1, name: 'User 1' },
            },
          ]),
        } as unknown as SelectQueryBuilder<Advice>;

        return mockQueryBuilder;
      });

      const result = await service.getByOrderID(123);
      expect(result).toEqual(mockAdvices);
      expect(adviceRepository.createQueryBuilder).toHaveBeenCalledWith('advice');
      expect(adviceRepository.createQueryBuilder().leftJoinAndSelect).toHaveBeenCalledWith('advice.adviceModule', 'adviceModule');
      expect(adviceRepository.createQueryBuilder().leftJoinAndSelect).toHaveBeenCalledWith('advice.adviceType', 'adviceType');
      expect(adviceRepository.createQueryBuilder().leftJoinAndSelect).toHaveBeenCalledWith('advice.assignUser', 'assignUser');
      expect(adviceRepository.createQueryBuilder().leftJoinAndSelect).toHaveBeenCalledWith('advice.adviceUser', 'adviceUser');
      expect(adviceRepository.createQueryBuilder().where).toHaveBeenCalledWith('advice.orderID = :orderID', { orderID: 123 });
      expect(adviceRepository.createQueryBuilder().getMany).toHaveBeenCalled();
    });
  });

  describe('getByAdviceUserID', () => {
    it('should return advice by AdviceUserID', async () => {
      const mockAdvices = [
        {
          id: 1,
          orderID: '123',
          adviceModuleId: 1,
          promptId: 1,
          adviceText: 'Test advice 1',
          assignUserId: 1,
          adviceUserId: 1,
          name: 'User 1',
          phone: '1234567890',
          gender: 'Male',
          orderTime: new Date(),
          adviceModuleName: 'Module 1',
          diagnosisNames: 'Diagnosis 1 ||| Diagnosis 2',
        },
      ];

      jest.spyOn(connection, 'query').mockResolvedValue([
        {
          ID: 1,
          OrderID: '123',
          Advice_Module_ID: 1,
          Prompt_ID: 1,
          Advice_Text: 'Test advice 1',
          Assign_User_ID: 1,
          Advice_User_ID: 1,
          name: 'User 1',
          phone: '1234567890',
          gender: 'Male',
          Order_Time: new Date(),
          AdviceModuleName: 'Module 1',
          diagnosisNames: 'Diagnosis 1 ||| Diagnosis 2',
        },
      ]);

      const result = await service.getByAdviceUserID(1);
      expect(result).toEqual(mockAdvices);
      expect(connection.query).toHaveBeenCalledWith(
        expect.any(String),
        [1]
      );
    });
  });

  describe('updateByAdviceID', () => {
    it('should update advice by AdviceID', async () => {
      const mockResult = { affected: 1, raw: [], generatedMaps: [] } as UpdateResult;

      jest.spyOn(adviceRepository, 'update').mockResolvedValue(mockResult);

      const result = await service.updateByAdviceID(1, 'Updated advice');
      expect(result).toEqual({ adviceID: 1, adviceText: 'Updated advice' });
      expect(adviceRepository.update).toHaveBeenCalledWith(1, { adviceText: 'Updated advice', aiCreated: true });
    });
  });

  describe('updateByOrderIDAndAdviceTypeID', () => {
    it('should update advice by OrderID and AdviceTypeID', async () => {
      const mockResult = { affected: 1, raw: [], generatedMaps: [] } as UpdateResult;

      jest.spyOn(adviceRepository, 'update').mockResolvedValue(mockResult);

      const result = await service.updateByOrderIDAndAdviceTypeID('123', 1, 'Updated advice');
      expect(result).toEqual({ orderID: '123', adviceTypeID: 1, adviceText: 'Updated advice' });
      expect(adviceRepository.update).toHaveBeenCalledWith({ orderID: '123', adviceTypeID: 1 }, { adviceText: 'Updated advice' });
    });
  });
});
