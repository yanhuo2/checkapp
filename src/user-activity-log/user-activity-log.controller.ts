import { Controller, Post, Body, HttpStatus, HttpCode } from '@nestjs/common';
import { UserActivityLogService } from './user-activity-log.service';
import { CreateUserActivityLogDto } from './dto/create-user-activity-log.dto';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('用户行为日志')
@Controller('api/user-activity-log')
export class UserActivityLogController {
    constructor(private readonly userActivityLogService: UserActivityLogService) { }

    @Post()
    @HttpCode(HttpStatus.OK)
    @ApiOperation({ summary: '创建用户行为日志' })
    @ApiResponse({ status: 200, description: '记录成功' })
    async create(@Body() createLogDto: CreateUserActivityLogDto) {
        return await this.userActivityLogService.create(createLogDto);
    }
}
