import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { v4 as uuidv4 } from 'uuid';
import * as path from 'path';
import * as fs from 'fs';
import { ExcelImportController } from './excel-import.controller';
import { ExcelImportService } from './excel-import.service';
import { CustomerEntity } from '../data-sync/entities/customer.entity';
import { OrderEntity } from '../data-sync/entities/order.entity';
import { ReviewEntity } from '../data-sync/entities/review.entity';
import { SummaryEntity } from '../data-sync/entities/summary.entity';
import { ExamEntity } from '../data-sync/entities/exam.entity';
import { SummaryExamEntity } from '../data-sync/entities/summary-exam.entity';
import { ReviewSummaryEntity } from '../data-sync/entities/review-summary.entity';
import { OrderSummaryEntity } from '../data-sync/entities/order-summary.entity';
import { DataSourceModule } from '../data-source/data-source.module';

// 确保上传目录存在
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

@Module({
  imports: [
    DataSourceModule,
    TypeOrmModule.forFeature([
      CustomerEntity,
      OrderEntity,
      ReviewEntity,
      SummaryEntity,
      ExamEntity,
      SummaryExamEntity,
      ReviewSummaryEntity,
      OrderSummaryEntity,
    ]),
    MulterModule.register({
      storage: diskStorage({
        destination: uploadDir,
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = path.extname(file.originalname);
          cb(null, file.fieldname + '-' + uniqueSuffix + ext);
        },
      }),
      fileFilter: (req, file, cb) => {
        // 只允许上传Excel文件
        const ext = path.extname(file.originalname).toLowerCase();
        if (ext !== '.xlsx' && ext !== '.xls') {
          return cb(new Error('只允许上传Excel文件(.xlsx或.xls)'), false);
        }
        cb(null, true);
      },
      limits: {
        fileSize: 5 * 1024 * 1024, // 限制文件大小为5MB
      },
    }),
  ],
  controllers: [ExcelImportController],
  providers: [ExcelImportService],
  exports: [ExcelImportService],
})
export class ExcelImportModule {} 