import { ApiProperty } from "@nestjs/swagger";
import { IsNumber } from "class-validator";

export class GenerateTaskDto {
  @ApiProperty({ description: "id" })
  @IsNumber()
  order: number;
}
