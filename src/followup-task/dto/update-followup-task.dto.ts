import { PartialType } from "@nestjs/swagger";
import { CreateFollowupTaskDto } from "./create-followup-task.dto";

export class UpdateFollowupTaskDto extends PartialType(
  CreateFollowupTaskDto
) {}
