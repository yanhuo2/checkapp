import { PartialType } from '@nestjs/swagger';
import { CreateAdviceTypeDto } from './create-advice-type.dto';

export class UpdateAdviceTypeDto extends PartialType(CreateAdviceTypeDto) {} 