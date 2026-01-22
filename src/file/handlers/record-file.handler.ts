import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TelRecord } from "../../tel-record/entities/tel-record.entity";
import * as path from "path";
import moment from "moment";
import { BaseFileHandler, FileSaveConfig } from "./base-file.handler";
import { UploadFileDto } from "../dto/upload-file.dto";

/**
 * 录音文件处理器
 */
@Injectable()
export class RecordFileHandler extends BaseFileHandler {
  constructor(
    @InjectRepository(TelRecord)
    private telRecordRepository: Repository<TelRecord>
  ) {
    super();
  }

  /**
   * 验证必填参数
   * @param uploadFileDto 上传文件DTO
   */
  protected validateParams(uploadFileDto: UploadFileDto): void {
    if (!uploadFileDto.record_id) {
      throw new BadRequestException("录音文件上传需要提供 record_id");
    }
  }

  /**
   * 获取文件保存配置
   * @param file 文件对象
   * @param uploadFileDto 上传文件DTO
   * @returns 文件保存配置
   */
  protected async getFileSaveConfig(
    file: Express.Multer.File,
    uploadFileDto: UploadFileDto
  ): Promise<FileSaveConfig> {
    const { record_id } = uploadFileDto;

    // 查询通话记录
    const record = await this.telRecordRepository.findOne({
      where: { record_id },
    });

    if (!record) {
      throw new NotFoundException("未找到对应的通话记录");
    }

    // 根据 start_timestamp 生成日期文件夹
    const date = moment(record.start_timestamp * 1000).format("YYYY-MM-DD");

    return {
      fileName: file.originalname,
      relativePath: path.join("record", date),
    };
  }

  /**
   * 处理录音文件
   * @param file 文件对象
   * @param uploadFileDto 上传文件DTO
   * @returns 文件路径
   */
  async handle(
    file: Express.Multer.File,
    uploadFileDto: UploadFileDto
  ): Promise<string> {
    this.validateParams(uploadFileDto);

    const config = await this.getFileSaveConfig(file, uploadFileDto);

    return await this.saveFile(file, config);
  }
}
