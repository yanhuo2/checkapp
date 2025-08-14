import { Test, TestingModule } from '@nestjs/testing';
import { FollowupTaskDictService } from './followup-task-dict.service';

describe('FollowupTaskDictService', () => {
  let service: FollowupTaskDictService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FollowupTaskDictService],
    }).compile();

    service = module.get<FollowupTaskDictService>(FollowupTaskDictService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
