import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  let controller: OrderController;
  let service: OrderService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [
        {
          provide: OrderService,
          useValue: {
            getOrdersByDate: jest.fn(),
            getOrderById: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<OrderController>(OrderController);
    service = module.get<OrderService>(OrderService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getOrdersByDate', () => {
    it('should call service with default date', async () => {
      const result = [];
      jest.spyOn(service, 'getOrdersByDate').mockResolvedValue(result);

      expect(await controller.getOrdersByDate(undefined)).toBe(result);
      expect(service.getOrdersByDate).toHaveBeenCalledWith('2024-12-03');
    });

    it('should call service with provided date', async () => {
      const result = [];
      const date = '2024-01-01';
      jest.spyOn(service, 'getOrdersByDate').mockResolvedValue(result);

      expect(await controller.getOrdersByDate(date)).toBe(result);
      expect(service.getOrdersByDate).toHaveBeenCalledWith(date);
    });
  });

  describe('getOrderById', () => {
    it('should call service with orderId', async () => {
      const result = {};
      const orderId = '123';
      jest.spyOn(service, 'getOrderById').mockResolvedValue(result);

      expect(await controller.getOrderById(orderId)).toBe(result);
      expect(service.getOrderById).toHaveBeenCalledWith(orderId);
    });
  });
});
