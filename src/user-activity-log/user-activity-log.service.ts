import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserActivityLog } from './entities/user-activity-log.entity';

@Injectable()
export class UserActivityLogService {
    private readonly logger = new Logger(UserActivityLogService.name);

    constructor(
        @InjectRepository(UserActivityLog)
        private readonly userActivityLogRepository: Repository<UserActivityLog>,
    ) { }

    async create(logData: Partial<UserActivityLog>): Promise<UserActivityLog> {
        try {
            const log = this.userActivityLogRepository.create(logData);
            return await this.userActivityLogRepository.save(log);
        } catch (error) {
            this.logger.error(`Failed to create user activity log: ${error.message}`, error.stack);
            // 不抛出错误，避免日志记录失败影响主业务流程
            return null;
        }
    }
}
