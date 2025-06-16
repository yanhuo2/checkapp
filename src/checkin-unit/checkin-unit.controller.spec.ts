import { Test, TestingModule } from '@nestjs/testing';
import { CheckinUnitController } from './checkin-unit.controller';
import { CheckinUnitService } from './checkin-unit.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinUnit } from './entities/checkin-unit.entity';
import { CheckinGoal } from '../checkin-goal/entities/checkin-goal.entity';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';
import { CheckinType } from '../checkin-type/entities/checkin-type.entity';
import { CheckinInterval } from '../checkin-interval/entities/checkin-interval.entity';
import { Customer } from '../customer/entities/customer.entity';
describe('CheckinUnitController', () => {
  let controller: CheckinUnitController;
  let service: CheckinUnitService;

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
            CheckinUnit,
            CheckinGoal,
            CheckinRecord,
            CheckinType,
            CheckinInterval,
            Customer,
          ],
          synchronize: true,
        }),
        TypeOrmModule.forFeature([CheckinUnit]),
      ],
      controllers: [CheckinUnitController],
      providers: [CheckinUnitService],
    }).compile();

    controller = module.get<CheckinUnitController>(CheckinUnitController);
    service = module.get<CheckinUnitService>(CheckinUnitService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new checkin unit', async () => {
      const createCheckinUnitDto = { name: '步数' };
      const expectedResult = {
        id: 1,
        name: '步数',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(service, 'create').mockResolvedValue({
        ...expectedResult,
        checkinGoals: [],
        checkinRecords: [],
      });

      const result = await controller.create(createCheckinUnitDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findAll', () => {
    it('should return an array of checkin units', async () => {
      const expectedResult = [
        {
          id: 1,
          name: '步数',
          checkinGoals: [],
          checkinRecords: [],
        },
        {
          id: 2,
          name: '公里',
          checkinGoals: [],
          checkinRecords: [],
        },
      ];

      jest.spyOn(service, 'findAll').mockResolvedValue(
        expectedResult.map((r) => ({
          ...r,
          checkinGoals: [],
          checkinRecords: [],
        })),
      );

      const result = await controller.findAll();
      expect(result).toEqual(expectedResult);
    });
  });

  describe('findOne', () => {
    it('should return a single checkin unit', async () => {
      const expectedResult = {
        id: 1,
        name: '步数',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(service, 'findOne').mockResolvedValue({
        ...expectedResult,
        checkinGoals: [],
        checkinRecords: [],
      });

      const result = await controller.findOne('1');
      expect(result).toEqual(expectedResult);
    });
  });

  describe('update', () => {
    it('should update a checkin unit', async () => {
      const updateCheckinUnitDto = { name: '新的名称' };
      const expectedResult = {
        id: 1,
        name: '新的名称',
        checkinGoals: [],
        checkinRecords: [],
      };

      jest.spyOn(service, 'update').mockResolvedValue({
        ...expectedResult,
        checkinGoals: [],
        checkinRecords: [],
      });

      const result = await controller.update('1', updateCheckinUnitDto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('remove', () => {
    it('should remove a checkin unit', async () => {
      jest.spyOn(service, 'remove').mockResolvedValue(undefined);

      await controller.remove('1');
      expect(service.remove).toHaveBeenCalledWith(1);
    });
  });
});
