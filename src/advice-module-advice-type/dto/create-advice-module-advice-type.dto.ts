import { IsInt } from 'class-validator';

export class CreateAdviceModuleAdviceTypeDto {
  @IsInt()
  adviceModuleId: number;

  @IsInt()
  adviceTypeId: number;
}
