import { PartialType } from '@nestjs/swagger';
import { CreateFollowupTaskDictDto } from './create-followup-task-dict.dto';

export class UpdateFollowupTaskDictDto extends PartialType(CreateFollowupTaskDictDto) {}
