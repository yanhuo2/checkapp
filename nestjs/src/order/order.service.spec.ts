import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderService } from './order.service';
import { Order } from './entities/order.entity';

describe('OrderService', () => {
  let service: OrderService;
  let repository: Repository<Order>;

  const mockOrder = {
    id: 1,
    orderTime: new Date(),
    orderCode: 'TEST123',
  } as Order;

  const mockOrders = [
    {
      orderId: '1',
      orderTime: new Date(),
    },
  ] as Order[];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrderService,
        {
          provide: getRepositoryToken(Order),
          useValue: {
            createQueryBuilder: jest.fn().mockImplementation(() => ({
              leftJoinAndSelect: jest.fn().mockReturnThis(),
              select: jest.fn().mockReturnThis(),
              where: jest.fn().mockReturnThis(),
              getOne: jest
                .fn()
                .mockImplementation(() => Promise.resolve(mockOrder)),
              getMany: jest
                .fn()
                .mockImplementation(() => Promise.resolve(mockOrders)),
              groupBy: jest.fn().mockReturnThis(),
              addGroupBy: jest.fn().mockReturnThis(),
            })),
          },
        },
      ],
    }).compile();

    service = module.get<OrderService>(OrderService);
    repository = module.get<Repository<Order>>(getRepositoryToken(Order));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getOrderById', () => {
    it('should return order details', async () => {
      const mockOrder = {
        id: 1,
        orderTime: new Date(),
        orderCode: 'TEST123',
      } as Order;
      jest
        .spyOn(repository.createQueryBuilder(), 'getOne')
        .mockResolvedValue(mockOrder);

      const result = await service.getOrderById('1');
      expect(result).toEqual({
        ...mockOrder,
        orderTime: expect.any(Date),
      });
      expect(repository.createQueryBuilder).toHaveBeenCalled();
    });
  });

  describe('getOrdersByDate', () => {
    it('should return orders for specific date', async () => {
      const mockOrders = [
        {
          orderId: '1',
          orderTime: new Date(),
        },
      ] as Order[];
      jest
        .spyOn(repository.createQueryBuilder(), 'getMany')
        .mockResolvedValue(mockOrders);

      const result = await service.getOrdersByDate('2024-01-01');
      expect(result).toEqual([
        {
          ...mockOrders[0],
          orderTime: expect.any(Date),
        },
      ]);
      expect(repository.createQueryBuilder).toHaveBeenCalled();
    });
  });
});
