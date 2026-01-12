import { Injectable, BadRequestException } from "@nestjs/common";
import { FileType, UploadFileDto } from "./dto/upload-file.dto";
import {
  BaseFileHandler,
  RecordFileHandler,
  ReviewFileHandler,
} from "./handlers";

@Injectable()
export class FileService {
  private readonly handlerMap: Map<FileType, BaseFileHandler>;

  constructor(
    private readonly recordFileHandler: RecordFileHandler,
    private readonly reviewFileHandler: ReviewFileHandler
  ) {
    // 初始化处理器映射
    this.handlerMap = new Map<FileType, BaseFileHandler>([
      [FileType.RECORD, this.recordFileHandler],
      [FileType.RREVIEW, this.reviewFileHandler],
    ]);
  }

  /**
   * 上传文件（根据类型分发到不同的处理器）
   * @param file 文件对象
   * @param uploadFileDto 上传文件DTO
   * @returns 文件路径
   */
  async uploadFile(
    file: Express.Multer.File,
    uploadFileDto: UploadFileDto
  ): Promise<string> {
    const { type } = uploadFileDto;

    const handler = this.handlerMap.get(type);

    if (!handler) {
      throw new BadRequestException("不支持的文件类型");
    }

    return await handler.handle(file, uploadFileDto);
  }
}
