import { Controller, Get, Query, Param, ParseIntPipe } from '@nestjs/common';
import { AbnormalClassificationService } from './abnormal-classification.service';
import { StatisticsQueryDto, UserListQueryDto } from './dto';

/**
 * AB类异常分类Controller
 */
@Controller('api/abnormal-statistics')
export class AbnormalClassificationController {
    constructor(
        private readonly abnormalClassificationService: AbnormalClassificationService,
    ) { }

    /**
     * 获取检后报表统计
     */
    @Get('report')
    async getReport(@Query() query: StatisticsQueryDto) {
        try {
            const data = await this.abnormalClassificationService.getStatistics(query);
            return {
                success: true,
                data,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
            };
        }
    }

    /**
     * 获取AB类用户列表
     */
    @Get('user-list')
    async getUserList(@Query() query: UserListQueryDto) {
        try {
            const data = await this.abnormalClassificationService.getUserList(query);
            return {
                success: true,
                data,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
            };
        }
    }

    /**
     * 获取订单的AB类异常明细
     */
    @Get('order/:orderId/details')
    async getOrderDetails(@Param('orderId', ParseIntPipe) orderId: number) {
        try {
            const data = await this.abnormalClassificationService.getOrderAbnormalDetails(
                orderId,
            );
            return {
                success: true,
                data,
            };
        } catch (error) {
            return {
                success: false,
                message: error.message,
            };
        }
    }
}
