import * as crypto from "crypto";

/**
 * 计算文件hash值
 * @param file 文件对象
 * @returns hash值
 */
export function calculateFileHash(file: Express.Multer.File): string {
  return crypto.createHash("md5").update(file.buffer).digest("hex");
}
