import { Test, TestingModule } from '@nestjs/testing';
import { FollowupTaskDictController } from './followup-task-dict.controller';
import { FollowupTaskDictService } from './followup-task-dict.service';

describe('FollowupTaskDictController', () => {
  let controller: FollowupTaskDictController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FollowupTaskDictController],
      providers: [FollowupTaskDictService],
    }).compile();

    controller = module.get<FollowupTaskDictController>(FollowupTaskDictController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
