import {
  Controller,
  Get,
  Query,
  Render,
  Req,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { AuthGuard } from '../../auth/auth.guard';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CheckinStatisticsService } from '../services/checkin-statistics.service';

/**
 * 打卡统计控制器
 * 负责处理所有与打卡相关的统计功能
 */
@ApiTags('statistics-checkin')
@Controller('statistics')
export class CheckinStatisticsController {
  private readonly logger = new Logger(CheckinStatisticsController.name);

  constructor(
    private readonly checkinStatisticsService: CheckinStatisticsService,
  ) {}

  // ===== 页面渲染路由 =====

  /**
   * 渲染打卡数据统计页面
   */
  @Get('checkin-record')
  @UseGuards(AuthGuard)
  @Render('statistics/index')
  async renderCheckinRecordPage(
    @Req() req,
    @Query('phone') phone?: string,
    @Query('name') name?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('autoQuery') autoQuery?: string,
  ) {
    this.logger.log(
      `Rendering checkin-record statistics page, with params: phone=${phone}, name=${name}, startDate=${startDate}, endDate=${endDate}, autoQuery=${autoQuery}`,
    );

    // 验证日期格式
    if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      this.logger.warn(`开始日期格式无效: ${startDate}，重置为空`);
      startDate = '';
    }

    if (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      this.logger.warn(`结束日期格式无效: ${endDate}，重置为空`);
      endDate = '';
    }

    // 确保日期有效性
    if (startDate && endDate) {
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);

      // 日期无效时重置
      if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
        this.logger.warn(`日期值无效，重置为空`);
        startDate = '';
        endDate = '';
      }
      // 如果开始日期晚于结束日期，交换它们
      else if (startDateObj > endDateObj) {
        this.logger.warn(`开始日期晚于结束日期，交换日期值`);
        const temp = startDate;
        startDate = endDate;
        endDate = temp;
      }
    }

    this.logger.log(`最终使用的日期范围: startDate=${startDate}, endDate=${endDate}`);

    // 确保autoQuery是布尔值
    const shouldAutoQuery = autoQuery === 'true';
    this.logger.log(`自动查询设置: ${shouldAutoQuery}`);

    return {
      session: req.session,
      phone: phone || '',
      name: name || '',
      startDate: startDate || '',
      endDate: endDate || '',
      autoQuery: shouldAutoQuery,
    };
  }

  /**
   * 渲染每日打卡客户列表页面
   */
  @Get('daily-checkin')
  @UseGuards(AuthGuard)
  @Render('statistics/daily-checkin')
  async renderDailyCheckinPage(@Req() req) {
    this.logger.log('Rendering daily-checkin statistics page');
    return { session: req.session };
  }

  /**
   * 渲染活跃度统计页面
   */
  @Get()
  @UseGuards(AuthGuard)
  @Render('Statistics')
  async renderStatisticsPage(@Req() req) {
    return { session: req.session };
  }

  // ===== 数据API路由 =====

  /**
   * 获取活跃度统计数据API
   */
  @Get('activity-data')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取活跃度统计数据' })
  @ApiQuery({ name: 'managementType', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getActivityStatisticsData(
    @Query('managementType') managementType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    this.logger.log(
      `获取活跃度统计数据: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`,
    );

    try {
      const totalUsers =
        await this.checkinStatisticsService.getTotalUsers(managementType);
      this.logger.log(`总参与管理数: ${totalUsers}`);

      const activeUsers = await this.checkinStatisticsService.getActiveUsers(
        managementType,
        startDate,
        endDate,
      );
      this.logger.log(`周期内活跃人数: ${activeUsers}`);

      const dailyActiveUsers =
        await this.checkinStatisticsService.getDailyActiveUsers(
          managementType,
          startDate,
          endDate,
        );
      this.logger.log(`日活人数: ${dailyActiveUsers}`);

      const genderDistribution =
        await this.checkinStatisticsService.getGenderDistribution(
          managementType,
        );
      this.logger.log(`性别分布: ${JSON.stringify(genderDistribution)}`);

      return {
        totalUsers,
        activeUsers,
        dailyActiveUsers,
        genderDistribution,
      };
    } catch (error) {
      this.logger.error(
        `获取活跃度统计数据失败: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * 获取打卡报表数据API
   */
  @UseGuards(AuthGuard)
  @Get('data')
  @ApiOperation({ summary: '获取统计数据' })
  @ApiQuery({ name: 'managementType', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getStatisticsData(
    @Query('managementType') managementType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    this.logger.log(
      `获取统计数据，参数：managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`,
    );

    try {
      const totalUsers =
        await this.checkinStatisticsService.getTotalUsers(managementType);
      this.logger.log(`总参与管理数: ${totalUsers}`);

      const activeUsers = await this.checkinStatisticsService.getActiveUsers(
        managementType,
        startDate,
        endDate,
      );
      this.logger.log(`周期内活跃人数: ${activeUsers}`);

      const dailyActiveUsers =
        await this.checkinStatisticsService.getDailyActiveUsers(
          managementType,
          startDate,
          endDate,
        );
      this.logger.log(`日活人数: ${dailyActiveUsers}`);

      const genderDistribution =
        await this.checkinStatisticsService.getGenderDistribution(
          managementType,
        );
      this.logger.log(`性别分布: ${JSON.stringify(genderDistribution)}`);

      return {
        totalUsers,
        activeUsers,
        dailyActiveUsers,
        genderDistribution,
      };
    } catch (error) {
      this.logger.error(`获取统计数据失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取用户打卡报表数据
   */
  @UseGuards(AuthGuard)
  @Get('checkin-report')
  @ApiOperation({ summary: '获取用户打卡报表数据' })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: '开始日期，格式：YYYY-MM-DD',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: '结束日期，格式：YYYY-MM-DD',
  })
  @ApiQuery({ name: 'phone', required: false, description: '用户手机号' })
  @ApiQuery({ name: 'name', required: false, description: '用户姓名' })
  getUserCheckinReportData(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('phone') phone?: string,
    @Query('name') name?: string,
  ) {
    this.logger.log(
      `获取用户打卡报表数据，参数：startDate=${startDate}, endDate=${endDate}, phone=${phone}, name=${name}`,
    );
    return this.checkinStatisticsService.getUserCheckinReportData(
      startDate,
      endDate,
      phone,
      name,
    );
  }

  /**
   * 获取每日打卡客户列表API
   */
  @UseGuards(AuthGuard)
  @Get('daily-checkin-list')
  @ApiOperation({ summary: '获取每日打卡客户列表' })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: '开始日期，格式：YYYY-MM-DD',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: '结束日期，格式：YYYY-MM-DD',
  })
  @ApiQuery({
    name: 'checkinType',
    required: false,
    description: '打卡类型：exercise(运动) 或 diet(饮食)',
  })
  async getDailyCheckinList(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('checkinType') checkinType?: string,
  ) {
    this.logger.log(
      `获取每日打卡客户列表，参数：startDate=${startDate}, endDate=${endDate}, checkinType=${checkinType}`,
    );
    return this.checkinStatisticsService.getDailyCheckinList(
      startDate,
      endDate,
      checkinType,
    );
  }

  /**
   * 获取活跃用户详情API
   */
  @UseGuards(AuthGuard)
  @Get('active-user-details')
  @ApiOperation({ summary: '获取活跃用户详情' })
  @ApiQuery({ name: 'managementType', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getActiveUserDetailsData(
    @Query('managementType') managementType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    this.logger.log(
      `获取活跃用户详情，参数：managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`,
    );
    return this.checkinStatisticsService.getActiveUserDetails(
      managementType,
      startDate,
      endDate,
    );
  }

  /**
   * 获取用户详情API
   */
  @Get('users')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取用户详情' })
  @ApiQuery({ name: 'type', required: true })
  @ApiQuery({ name: 'gender', required: false })
  @ApiQuery({ name: 'managementType', required: false })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  async getUserDetails(
    @Query('type') type: string,
    @Query('gender') gender?: string,
    @Query('managementType') managementType?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    this.logger.log(
      `获取用户详情: type=${type}, gender=${gender}, managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`,
    );

    try {
      let users = [];

      if (type === 'total') {
        users =
          await this.checkinStatisticsService.getTotalUserDetails(
            managementType,
          );
      } else if (type === 'active') {
        users = await this.checkinStatisticsService.getActiveUserDetails(
          managementType,
          startDate,
          endDate,
        );
      } else if (type === 'daily') {
        users =
          await this.checkinStatisticsService.getDailyActiveUserDetails(
            managementType,
            startDate,
            endDate,
          );
      } else if (type === 'gender') {
        users = await this.checkinStatisticsService.getUserDetailsByGender(
          gender,
          managementType,
        );
      }

      this.logger.log(`获取到 ${users.length} 个用户详情`);
      return { users };
    } catch (error) {
      this.logger.error(`获取用户详情失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * 获取客户信息API
   */
  @Get('api/customers/info')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: '获取客户基本信息' })
  @ApiQuery({ name: 'phone', required: false, description: '手机号' })
  @ApiQuery({ name: 'name', required: false, description: '姓名' })
  async getCustomerInfo(
    @Query('phone') phone?: string,
    @Query('name') name?: string,
  ) {
    this.logger.log(`获取客户基本信息，参数：phone=${phone}, name=${name}`);
    return this.checkinStatisticsService.getCustomerInfo(phone, name);
  }
}

