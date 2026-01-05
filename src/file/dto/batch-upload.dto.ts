import { ApiProperty } from "@nestjs/swagger";

/**
 * 单个PDF处理结果
 */
export class PdfProcessResult {
  @ApiProperty({ description: "文件名" })
  filename: string;

  @ApiProperty({ description: "是否成功" })
  success: boolean;

  @ApiProperty({ description: "提取的姓名", required: false })
  customerName?: string;

  @ApiProperty({ description: "提取的订单号", required: false })
  orderCode?: string;

  @ApiProperty({ description: "文件路径", required: false })
  filePath?: string;

  @ApiProperty({ description: "错误信息", required: false })
  error?: string;

  @ApiProperty({ description: "提示信息", required: false })
  message?: string;

  @ApiProperty({ description: "是否为待处理状态", required: false })
  isPending?: boolean;
}

/**
 * 批量上传响应DTO
 */
export class BatchUploadResponseDto {
  @ApiProperty({ description: "总文件数" })
  total: number;

  @ApiProperty({ description: "成功数量" })
  successCount: number;

  @ApiProperty({ description: "失败数量" })
  failureCount: number;

  @ApiProperty({ description: "处理结果列表", type: [PdfProcessResult] })
  results: PdfProcessResult[];
}
