import { PartialType } from '@nestjs/swagger';
import { CreateFollowupTaskNewDto } from './create-followup-task-new.dto';

export class UpdateFollowupTaskNewDto extends PartialType(CreateFollowupTaskNewDto) {}
