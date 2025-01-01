import { Test, TestingModule } from '@nestjs/testing';
import { CheckinUnitController } from './checkin-unit.controller';

describe('CheckinUnitController', () => {
  let controller: CheckinUnitController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CheckinUnitController],
    }).compile();

    controller = module.get<CheckinUnitController>(CheckinUnitController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
