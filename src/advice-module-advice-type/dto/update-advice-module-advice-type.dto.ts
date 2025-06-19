import { IsInt } from 'class-validator';

export class UpdateAdviceModuleAdviceTypeDto {
  @IsInt()
  newAdviceTypeId: number;
}
