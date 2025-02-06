import { PartialType } from '@nestjs/swagger';
import { CreateCheckinGoalDto } from './create-checkin-goal.dto';

export class UpdateCheckinGoalDto extends PartialType(CreateCheckinGoalDto) {} 