import { Test, TestingModule } from '@nestjs/testing';
import { AdviceController } from './advice.controller';
import { AdviceService } from './advice.service';
import { Advice } from './entities/advice.entity';

describe('AdviceController', () => {
  let controller: AdviceController;
  let service: AdviceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdviceController],
      providers: [
        {
          provide: AdviceService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
            getByOrderID: jest.fn(),
            updateByOrderIDAndAdviceTypeID: jest.fn(),
          getByAdviceUserID: jest.fn(),
          updateByAdviceID: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AdviceController>(AdviceController);
    service = module.get<AdviceService>(AdviceService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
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

      jest.spyOn(service, 'create').mockResolvedValue(mockAdvice);

      const result = await controller.create(mockAdvice);
      expect(result).toEqual(mockAdvice);
      expect(service.create).toHaveBeenCalledWith(mockAdvice);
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

      jest.spyOn(service, 'findAll').mockResolvedValue(mockAdvices);

      const result = await controller.findAll();
      expect(result).toEqual(mockAdvices);
      expect(service.findAll).toHaveBeenCalled();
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

      jest.spyOn(service, 'findOne').mockResolvedValue(mockAdvice);

      const result = await controller.findOne('1');
      expect(result).toEqual(mockAdvice);
      expect(service.findOne).toHaveBeenCalledWith(1);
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

      jest.spyOn(service, 'update').mockResolvedValue(mockAdvice);

      const result = await controller.update('1', mockAdvice);
      expect(result).toEqual(mockAdvice);
      expect(service.update).toHaveBeenCalledWith(1, mockAdvice);
    });
  });

  describe('remove', () => {
    it('should remove an advice', async () => {
      jest.spyOn(service, 'remove').mockResolvedValue({ affected: 1 });

      const result = await controller.remove('1');
      expect(result).toEqual({ affected: 1 });
      expect(service.remove).toHaveBeenCalledWith(1);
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

      jest.spyOn(service, 'getByOrderID').mockResolvedValue(mockAdvices);

      const result = await controller.getByOrderID('123');
      expect(result).toEqual(mockAdvices);
      expect(service.getByOrderID).toHaveBeenCalledWith(123);
    });
  });

  describe('updateByOrderID', () => {
    it('should update advice by OrderID and AdviceTypeID', async () => {
      const mockUpdates = [
        { adviceId: 1, adviceText: 'Updated advice 1' },
        { adviceId: 2, adviceText: 'Updated advice 2' },
      ];

      const mockResults = [
        { adviceID: 1, adviceText: 'Updated advice 1' },
        { adviceID: 2, adviceText: 'Updated advice 2' },
      ];

jest.spyOn(service, 'updateByOrderIDAndAdviceTypeID').mockImplementation((orderID, adviceTypeID, adviceText) => {
  return Promise.resolve(mockResults.find(result => result.adviceID === adviceTypeID));
});

      const result = await controller.updateByOrderID('123', mockUpdates);
      expect(result).toEqual(mockResults);
      expect(service.updateByOrderIDAndAdviceTypeID).toHaveBeenCalledWith('123', 1, 'Updated advice 1');
      expect(service.updateByOrderIDAndAdviceTypeID).toHaveBeenCalledWith('123', 2, 'Updated advice 2');
    });
  });
});
