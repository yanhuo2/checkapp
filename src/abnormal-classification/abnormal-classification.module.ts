import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AbnormalClassificationController } from './abnormal-classification.controller';
import { AbnormalClassificationService } from './abnormal-classification.service';
import {
    AbnormalClassificationBatch,
    AbnormalClassificationItem,
} from './entities';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            AbnormalClassificationBatch,
            AbnormalClassificationItem,
        ]),
    ],
    controllers: [AbnormalClassificationController],
    providers: [AbnormalClassificationService],
    exports: [AbnormalClassificationService],
})
export class AbnormalClassificationModule { }
