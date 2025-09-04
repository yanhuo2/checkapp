import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FileController } from "./file.controller";
import { FileService } from "./file.service";
import { TelRecord } from "../tel-record/entities/tel-record.entity";

@Module({
  imports: [TypeOrmModule.forFeature([TelRecord])],
  controllers: [FileController],
  providers: [FileService],
  exports: [FileService],
})
export class FileModule {}
