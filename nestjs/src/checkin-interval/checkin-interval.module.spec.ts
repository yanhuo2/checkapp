import { Test, TestingModule } from '@nestjs/testing';
import { CheckinIntervalModule } from './checkin-interval.module';

describe('CheckinIntervalModule', () => {
  let checkinIntervalModule: CheckinIntervalModule;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [CheckinIntervalModule],
    }).compile();

    checkinIntervalModule = module.get<CheckinIntervalModule>(CheckinIntervalModule);
  });

  it('should be defined', () => {
    expect(checkinIntervalModule).toBeDefined();
  });
});
