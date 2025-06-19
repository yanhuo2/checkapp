import { PartialType } from '@nestjs/swagger';
import { CreateAdviceModuleDto } from './create-advice-module.dto';

export class UpdateAdviceModuleDto extends PartialType(CreateAdviceModuleDto) {}
