import { UploadFileDto } from "../dto/upload-file.dto";
import * as fs from "fs";
import * as path from "path";

/**
 * 文件保存配置接口
 */
export interface FileSaveConfig {
  /** 文件名 */
  fileName: string;
  /** 相对路径（从 uploads 开始） */
  relativePath: string;
}

/**
 * 文件处理器基类
 */
export abstract class BaseFileHandler {
  /**
   * 处理文件上传
   * @param file 文件对象
   * @param uploadFileDto 上传文件DTO
   * @returns 文件路径
   */
  abstract handle(
    file: Express.Multer.File,
    uploadFileDto: UploadFileDto
  ): Promise<string>;

  /**
   * 验证必填参数
   * @param uploadFileDto 上传文件DTO
   */
  protected abstract validateParams(uploadFileDto: UploadFileDto): void;

  /**
   * 获取文件保存配置（子类实现具体逻辑）
   * @param file 文件对象
   * @param uploadFileDto 上传文件DTO
   * @returns 文件保存配置
   */
  protected abstract getFileSaveConfig(
    file: Express.Multer.File,
    uploadFileDto: UploadFileDto
  ): Promise<FileSaveConfig>;

  /**
   * 保存文件到指定路径（通用方法）
   * @param file 文件对象
   * @param config 文件保存配置
   * @returns 文件相对路径
   */
  protected async saveFile(
    file: Express.Multer.File,
    config: FileSaveConfig
  ): Promise<string> {
    const { fileName, relativePath } = config;

    // 构建完整的上传目录路径
    const uploadDir = path.join(process.cwd(), "uploads", relativePath);

    // 确保目录存在
    await fs.promises.mkdir(uploadDir, { recursive: true });

    // 构建完整的文件路径
    const filePath = path.join(uploadDir, fileName);

    // 检查文件是否已存在
    try {
      await fs.promises.access(filePath);
      // 文件已存在确保，直接返回路径（使用正斜杠）
      return path.join("uploads", relativePath, fileName).replace(/\\/g, "/");
    } catch (error) {
      // 文件不存在，写入新文件
      await fs.promises.writeFile(filePath, file.buffer);
      return path.join("uploads", relativePath, fileName).replace(/\\/g, "/");
    }
  }
}
