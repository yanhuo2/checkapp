import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TelRecord } from "../tel-record/entities/tel-record.entity";
import * as fs from "fs";
import * as path from "path";
import moment from "moment";
import { FileType } from "./dto/upload-file.dto";

@Injectable()
export class FileService {
  constructor(
    @InjectRepository(TelRecord)
    private telRecordRepository: Repository<TelRecord>
  ) {}

  /**
   * 上传文件
   * @param file 文件对象
   * @param type 文件类型
   * @param recordId 记录ID
   * @returns 文件路径
   */
  async uploadFile(
    file: Express.Multer.File,
    type: FileType,
    recordId?: string
  ): Promise<string> {
    if (type === FileType.RECORD) {
      if (!recordId) {
        throw new Error("录音文件上传需要提供 record_id");
      }
      return await this.handleRecordFile(file, recordId);
    }
    throw new Error("不支持的文件类型");
  }

  /**
   * 处理录音文件
   * @param file 文件对象
   * @param recordId 记录ID
   * @returns 文件路径
   */
  private async handleRecordFile(
    file: Express.Multer.File,
    recordId: string
  ): Promise<string> {
    // 查询通话记录
    const record = await this.telRecordRepository.findOne({
      where: { record_id: recordId },
    });

    if (!record) {
      throw new NotFoundException("未找到对应的通话记录");
    }

    // 根据 start_timestamp 生成日期文件夹
    const date = moment(record.start_timestamp * 1000).format("YYYY-MM-DD");
    const uploadDir = path.join(process.cwd(), "uploads", "record", date);

    // 确保目录存在
    await fs.promises.mkdir(uploadDir, { recursive: true });

    // 生成文件名（使用原始文件名）
    const fileName = file.originalname;
    const filePath = path.join(uploadDir, fileName);

    // 检查文件是否已存在
    try {
      await fs.promises.access(filePath);
      // 文件已存在，直接返回路径
      return path.join("uploads", "record", date, fileName);
    } catch (error) {
      // 文件不存在，写入新文件
      await fs.promises.writeFile(filePath, file.buffer);
      return path.join("uploads", "record", date, fileName);
    }
  }
}
