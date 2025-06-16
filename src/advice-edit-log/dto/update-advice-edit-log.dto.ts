import { PartialType } from '@nestjs/swagger';
import { CreateAdviceEditLogDto } from './create-advice-edit-log.dto';

export class UpdateAdviceEditLogDto extends PartialType(
  CreateAdviceEditLogDto,
) {}
