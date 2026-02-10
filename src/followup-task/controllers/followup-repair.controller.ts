import { Controller, Post, Body, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { FollowupRepairService, RepairStats } from '../services/followup-repair.service';
import { RepairFollowupDto, RepairSingleFollowupDto } from '../dto/repair-followup.dto';
// import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard'; // 根据实际情况引入

/**
 * 随访任务修复控制器
 */
@ApiTags('随访任务修复')
@Controller('followup-repair')
// @UseGuards(JwtAuthGuard) // 根据需要启用认证
export class FollowupRepairController {
  constructor(private readonly repairService: FollowupRepairService) { }

  /**
   * 查询需要修复的订单（不执行修复）
   */
  @Get('check')
  @ApiOperation({ summary: '查询需要修复的订单' })
  @ApiResponse({ status: 200, description: '查询成功' })
  async checkOrders(@Query('days') days?: number) {
    const daysToCheck = days ? Number(days) : 14;
    const orders = await this.repairService.findOrdersNeedRepair(daysToCheck);

    return {
      success: true,
      data: {
        total: orders.length,
        orders: orders.map(order => ({
          orderId: order.order_id,
          customerId: order.customer_id,
          customerName: order.customer_name,
          orderTime: order.order_time,
          hasScript: order.has_script,
          hasTask: order.has_task,
          status: this.getOrderStatus(order.has_script, order.has_task),
        })),
      },
    };
  }

  /**
   * 执行修复操作
   */
  @Post('repair')
  @ApiOperation({ summary: '执行随访任务修复' })
  @ApiResponse({ status: 200, description: '修复成功' })
  async repairOrders(@Body() dto: RepairFollowupDto) {
    const stats = await this.repairService.repairOrders(dto.days, dto.dryRun);

    return {
      success: true,
      message: dto.dryRun ? '查询完成（未执行修复）' : '修复任务已提交到队列',
      data: stats,
    };
  }

  /**
   * 修复单个订单
   */
  @Post('repair-one')
  @ApiOperation({ summary: '修复单个订单' })
  @ApiResponse({ status: 200, description: '操作成功' })
  async repairOne(@Body() dto: RepairSingleFollowupDto) {
    const result = await this.repairService.repairSingleOrder(dto.orderId, dto.dryRun);

    return {
      success: true,
      data: result,
    };
  }

  /**
   * 获取订单状态描述
   */
  private getOrderStatus(hasScript: boolean, hasTask: boolean): string {
    if (hasScript && hasTask) {
      return '正常';
    } else if (hasScript && !hasTask) {
      return '有话术无任务';
    } else if (!hasScript && hasTask) {
      return '有任务无话术（异常）';
    } else {
      return '都没有';
    }
  }
}
