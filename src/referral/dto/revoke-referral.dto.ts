import { IsNotEmpty, IsString } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

/**
 * 撤回转诊单 DTO
 */
export class RevokeReferralDto {
  /**
   * 撤回原因
   */
  @ApiProperty({
    description: "撤回原因",
    example: "客户要求撤回",
    required: true,
  })
  @IsNotEmpty({ message: "撤回原因不能为空" })
  @IsString({ message: "撤回原因必须是字符串" })
  revokeReason: string;
}
