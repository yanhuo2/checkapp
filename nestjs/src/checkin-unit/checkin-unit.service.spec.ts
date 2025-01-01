import { Test, TestingModule } from '@nestjs/testing';
import { CheckinUnitService } from './checkin-unit.service';

describe('CheckinUnitService', () => {
  let service: CheckinUnitService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CheckinUnitService],
    }).compile();

    service = module.get<CheckinUnitService>(CheckinUnitService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
