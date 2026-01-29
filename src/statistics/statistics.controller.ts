import {
  Controller,
  Get,
  Query,
  Render,
  Req,
  UseGuards,
  Logger,
  Param,
} from "@nestjs/common";
import { StatisticsService } from "./statistics.service";
import { AuthGuard } from "../auth/auth.guard";
import { ApiTags, ApiOperation, ApiQuery } from "@nestjs/swagger";
import { DataSource } from "typeorm";
import { TelRecordQueryDto } from "./dto/tel-record-query.dto";
import { FollowupStatisticsQueryDto } from "./dto/followup-statistics-query.dto";
import { FollowupRecordsQueryDto } from "./dto/followup-records-query.dto";

@ApiTags("statistics")
@Controller("statistics")
export class StatisticsController {
  private readonly logger = new Logger(StatisticsController.name);

  constructor(
    private readonly statisticsService: StatisticsService,
    private readonly dataSource: DataSource
  ) {}

  // 渲染统计页面
  @Get()
  @UseGuards(AuthGuard)
  @Render("Statistics")
  async renderStatisticsPage(@Req() req) {
    return { session: req.session };
  }

  // 渲染统计报表入口页面
  @Get("index")
  @Render("statistics/mobile-statistics-index")
  async renderStatisticsIndexPage(@Req() req) {
    this.logger.log("Rendering statistics index page");
    return { session: req.session };
  }

  // 渲染随访情况统计页面
  @Get("followup-overview")
  @UseGuards(AuthGuard)
  @Render("statistics/followup-overview")
  async renderFollowupOverviewPage(@Req() req) {
    this.logger.log("Rendering followup-overview statistics page");
    return { session: req.session };
  }

  // 获取随访情况统计数据API
  @Get("followup-overview/data")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取随访情况统计（应访/实访/接通/率）" })
  @ApiQuery({
    name: "startMonth",
    required: false,
    description: "开始月份，格式：YYYY-MM",
  })
  @ApiQuery({
    name: "endMonth",
    required: false,
    description: "结束月份，格式：YYYY-MM",
  })
  @ApiQuery({
    name: "dictIds",
    required: false,
    description: "任务类型ID，多个用逗号分隔",
  })
  @ApiQuery({
    name: "staffIds",
    required: false,
    description: "员工ID，多个用逗号分隔",
  })
  async getFollowupOverviewData(
    @Query("startMonth") startMonth?: string,
    @Query("endMonth") endMonth?: string,
    @Query("dictIds") dictIds?: string,
    @Query("staffIds") staffIds?: string
  ) {
    this.logger.log(
      `获取随访情况统计数据: startMonth=${startMonth}, endMonth=${endMonth}, dictIds=${dictIds}, staffIds=${staffIds}`
    );
    return this.statisticsService.getFollowupOverview(
      startMonth,
      endMonth,
      dictIds,
      staffIds
    );
  }

  // 获取员工列表API
  @Get("followup-overview/staff-list")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取员工列表" })
  async getStaffList() {
    this.logger.log("获取员工列表");
    return this.statisticsService.getStaffList();
  }

  // 获取随访任务类型列表API
  @Get("followup-overview/task-types")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取随访任务类型列表" })
  async getFollowupTaskTypes() {
    this.logger.log("获取随访任务类型列表");
    return this.statisticsService.getFollowupTaskTypes();
  }

  // 获取随访分月趋势数据API
  @Get("followup-overview/monthly-trend")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取随访分月趋势数据（用于折线图）" })
  @ApiQuery({
    name: "startMonth",
    required: false,
    description: "开始月份，格式：YYYY-MM",
  })
  @ApiQuery({
    name: "endMonth",
    required: false,
    description: "结束月份，格式：YYYY-MM",
  })
  @ApiQuery({
    name: "dictIds",
    required: false,
    description: "任务类型ID，多个用逗号分隔",
  })
  @ApiQuery({
    name: "staffIds",
    required: false,
    description: "员工ID，多个用逗号分隔",
  })
  async getFollowupMonthlyTrend(
    @Query("startMonth") startMonth?: string,
    @Query("endMonth") endMonth?: string,
    @Query("dictIds") dictIds?: string,
    @Query("staffIds") staffIds?: string
  ) {
    this.logger.log(
      `获取随访分月趋势数据: startMonth=${startMonth}, endMonth=${endMonth}, dictIds=${dictIds}, staffIds=${staffIds}`
    );
    return this.statisticsService.getFollowupMonthlyTrend(
      startMonth,
      endMonth,
      dictIds,
      staffIds
    );
  }

  // 获取随访工作情况汇总数据API
  @Get("followup-overview/work-summary")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取随访工作情况汇总数据" })
  @ApiQuery({
    name: "startMonth",
    required: false,
    description: "开始月份，格式：YYYY-MM",
  })
  @ApiQuery({
    name: "endMonth",
    required: false,
    description: "结束月份，格式：YYYY-MM",
  })
  @ApiQuery({
    name: "dictIds",
    required: false,
    description: "任务类型ID，多个用逗号分隔",
  })
  @ApiQuery({
    name: "staffIds",
    required: false,
    description: "员工ID，多个用逗号分隔",
  })
  async getFollowupWorkSummary(
    @Query("startMonth") startMonth?: string,
    @Query("endMonth") endMonth?: string,
    @Query("dictIds") dictIds?: string,
    @Query("staffIds") staffIds?: string
  ) {
    this.logger.log(
      `获取随访工作情况汇总数据: startMonth=${startMonth}, endMonth=${endMonth}, dictIds=${dictIds}, staffIds=${staffIds}`
    );
    return this.statisticsService.getFollowupWorkSummary(
      startMonth,
      endMonth,
      dictIds,
      staffIds
    );
  }

  // 渲染打卡数据统计页面
  @Get("checkin-record")
  @UseGuards(AuthGuard)
  @Render("statistics/index")
  async renderCheckinRecordPage(
    @Req() req,
    @Query("phone") phone?: string,
    @Query("name") name?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
    @Query("autoQuery") autoQuery?: string
  ) {
    this.logger.log(
      `Rendering checkin-record statistics page, with params: phone=${phone}, name=${name}, startDate=${startDate}, endDate=${endDate}, autoQuery=${autoQuery}`
    );

    // 验证日期格式
    if (startDate && !/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      this.logger.warn(`开始日期格式无效: ${startDate}，重置为空`);
      startDate = "";
    }

    if (endDate && !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
      this.logger.warn(`结束日期格式无效: ${endDate}，重置为空`);
      endDate = "";
    }

    // 确保日期有效性
    if (startDate && endDate) {
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);

      // 日期无效时重置
      if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
        this.logger.warn(`日期值无效，重置为空`);
        startDate = "";
        endDate = "";
      }
      // 如果开始日期晚于结束日期，交换它们
      else if (startDateObj > endDateObj) {
        this.logger.warn(`开始日期晚于结束日期，交换日期值`);
        const temp = startDate;
        startDate = endDate;
        endDate = temp;
      }
    }

    this.logger.log(
      `最终使用的日期范围: startDate=${startDate}, endDate=${endDate}`
    );

    // 确保autoQuery是布尔值
    const shouldAutoQuery = autoQuery === "true";
    this.logger.log(`自动查询设置: ${shouldAutoQuery}`);

    return {
      session: req.session,
      phone: phone || "",
      name: name || "",
      startDate: startDate || "",
      endDate: endDate || "",
      autoQuery: shouldAutoQuery,
    };
  }

  // 渲染每日打卡客户列表页面
  @Get("daily-checkin")
  @UseGuards(AuthGuard)
  @Render("statistics/daily-checkin")
  async renderDailyCheckinPage(@Req() req) {
    this.logger.log("Rendering daily-checkin statistics page");
    return { session: req.session };
  }

  // 获取活跃度统计数据API
  @Get("activity-data")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取活跃度统计数据" })
  @ApiQuery({ name: "managementType", required: false })
  @ApiQuery({ name: "startDate", required: false })
  @ApiQuery({ name: "endDate", required: false })
  async getActivityStatisticsData(
    @Query("managementType") managementType?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    this.logger.log(
      `获取活跃度统计数据: managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`
    );

    try {
      const totalUsers =
        await this.statisticsService.getTotalUsers(managementType);
      this.logger.log(`总参与管理数: ${totalUsers}`);

      const activeUsers = await this.statisticsService.getActiveUsers(
        managementType,
        startDate,
        endDate
      );
      this.logger.log(`周期内活跃人数: ${activeUsers}`);

      const dailyActiveUsers = await this.statisticsService.getDailyActiveUsers(
        managementType,
        startDate,
        endDate
      );
      this.logger.log(`日活人数: ${dailyActiveUsers}`);

      const genderDistribution =
        await this.statisticsService.getGenderDistribution(managementType);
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
        error.stack
      );
      throw error;
    }
  }

  // 获取打卡报表数据API
  @UseGuards(AuthGuard)
  @Get("data")
  @ApiOperation({ summary: "获取统计数据" })
  @ApiQuery({ name: "managementType", required: false })
  @ApiQuery({ name: "startDate", required: false })
  @ApiQuery({ name: "endDate", required: false })
  async getStatisticsData(
    @Query("managementType") managementType?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    this.logger.log(
      `获取统计数据，参数：managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`
    );

    try {
      const totalUsers =
        await this.statisticsService.getTotalUsers(managementType);
      this.logger.log(`总参与管理数: ${totalUsers}`);

      const activeUsers = await this.statisticsService.getActiveUsers(
        managementType,
        startDate,
        endDate
      );
      this.logger.log(`周期内活跃人数: ${activeUsers}`);

      const dailyActiveUsers = await this.statisticsService.getDailyActiveUsers(
        managementType,
        startDate,
        endDate
      );
      this.logger.log(`日活人数: ${dailyActiveUsers}`);

      const genderDistribution =
        await this.statisticsService.getGenderDistribution(managementType);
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

  @UseGuards(AuthGuard)
  @Get("checkin-report")
  @ApiOperation({ summary: "获取用户打卡报表数据" })
  @ApiQuery({
    name: "startDate",
    required: false,
    description: "开始日期，格式：YYYY-MM-DD",
  })
  @ApiQuery({
    name: "endDate",
    required: false,
    description: "结束日期，格式：YYYY-MM-DD",
  })
  @ApiQuery({ name: "phone", required: false, description: "用户手机号" })
  @ApiQuery({ name: "name", required: false, description: "用户姓名" })
  getUserCheckinReportData(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
    @Query("phone") phone?: string,
    @Query("name") name?: string
  ) {
    this.logger.log(
      `获取用户打卡报表数据，参数：startDate=${startDate}, endDate=${endDate}, phone=${phone}, name=${name}`
    );
    return this.statisticsService.getUserCheckinReportData(
      startDate,
      endDate,
      phone,
      name
    );
  }

  // 获取每日打卡客户列表API
  @UseGuards(AuthGuard)
  @Get("daily-checkin-list")
  @ApiOperation({ summary: "获取每日打卡客户列表" })
  @ApiQuery({
    name: "startDate",
    required: false,
    description: "开始日期，格式：YYYY-MM-DD",
  })
  @ApiQuery({
    name: "endDate",
    required: false,
    description: "结束日期，格式：YYYY-MM-DD",
  })
  @ApiQuery({
    name: "checkinType",
    required: false,
    description: "打卡类型：exercise(运动) 或 diet(饮食)",
  })
  async getDailyCheckinList(
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string,
    @Query("checkinType") checkinType?: string
  ) {
    this.logger.log(
      `获取每日打卡客户列表，参数：startDate=${startDate}, endDate=${endDate}, checkinType=${checkinType}`
    );
    return this.statisticsService.getDailyCheckinList(
      startDate,
      endDate,
      checkinType
    );
  }

  // 获取活跃用户详情API
  @UseGuards(AuthGuard)
  @Get("active-user-details")
  @ApiOperation({ summary: "获取活跃用户详情" })
  @ApiQuery({ name: "managementType", required: false })
  @ApiQuery({ name: "startDate", required: false })
  @ApiQuery({ name: "endDate", required: false })
  async getActiveUserDetailsData(
    @Query("managementType") managementType?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    this.logger.log(
      `获取活跃用户详情，参数：managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`
    );
    return this.statisticsService.getActiveUserDetails(
      managementType,
      startDate,
      endDate
    );
  }

  // 获取用户详情API
  @Get("users")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取用户详情" })
  @ApiQuery({ name: "type", required: true })
  @ApiQuery({ name: "gender", required: false })
  @ApiQuery({ name: "managementType", required: false })
  @ApiQuery({ name: "startDate", required: false })
  @ApiQuery({ name: "endDate", required: false })
  async getUserDetails(
    @Query("type") type: string,
    @Query("gender") gender?: string,
    @Query("managementType") managementType?: string,
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    this.logger.log(
      `获取用户详情: type=${type}, gender=${gender}, managementType=${managementType}, startDate=${startDate}, endDate=${endDate}`
    );

    try {
      let users = [];

      if (type === "total") {
        users =
          await this.statisticsService.getTotalUserDetails(managementType);
      } else if (type === "active") {
        users = await this.statisticsService.getActiveUserDetails(
          managementType,
          startDate,
          endDate
        );
      } else if (type === "daily") {
        users = await this.statisticsService.getDailyActiveUserDetails(
          managementType,
          startDate,
          endDate
        );
      } else if (type === "gender") {
        users = await this.statisticsService.getUserDetailsByGender(
          gender,
          managementType
        );
      }

      this.logger.log(`获取到 ${users.length} 个用户详情`);
      return { users };
    } catch (error) {
      this.logger.error(`获取用户详情失败: ${error.message}`, error.stack);
      throw error;
    }
  }

  // 获取客户信息API
  @Get("api/customers/info")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取客户基本信息" })
  @ApiQuery({ name: "phone", required: false, description: "手机号" })
  @ApiQuery({ name: "name", required: false, description: "姓名" })
  async getCustomerInfo(
    @Query("phone") phone?: string,
    @Query("name") name?: string
  ) {
    this.logger.log(`获取客户基本信息，参数：phone=${phone}, name=${name}`);

    try {
      // 构建查询
      let query = `
        SELECT 
          c.name,
          cp.Phone as phone,
          CASE 
            WHEN c.gender = '男' THEN 'M'
            WHEN c.gender = '女' THEN 'F'
            ELSE c.gender 
          END AS gender,
          TIMESTAMPDIFF(YEAR, c.birthday, CURDATE()) AS age
        FROM Customer c
        JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        WHERE 1=1
      `;

      const params = [];

      if (phone) {
        query += ` AND cp.Phone = ?`;
        params.push(phone);
      }

      if (name) {
        query += ` AND c.name LIKE ?`;
        params.push(`%${name}%`);
      }

      query += ` LIMIT 1`;

      // 执行查询
      const result = await this.dataSource.query(query, params);
      return result;
    } catch (error) {
      this.logger.error(`获取客户基本信息失败: ${error.message}`, error.stack);
      return [];
    }
  }

  // ===== 电话记录查询相关接口 =====

  // 渲染电话记录查询页面
  @Get("tel-records")
  @Render("statistics/tel-records")
  async renderTelRecordsPage(@Req() req) {
    this.logger.log("Rendering tel-records page");
    return { session: req.session };
  }

  // 获取电话记录数据API
  @Get("tel-records/data")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "查询电话记录数据" })
  @ApiQuery({ name: "taskStatus", required: false, description: "任务状态" })
  @ApiQuery({ name: "startDate", required: false, description: "开始日期" })
  @ApiQuery({ name: "endDate", required: false, description: "结束日期" })
  @ApiQuery({ name: "customerName", required: false, description: "客户姓名" })
  @ApiQuery({ name: "customerPhone", required: false, description: "客户电话" })
  @ApiQuery({ name: "seatUserId", required: false, description: "座席用户ID" })
  @ApiQuery({ name: "page", required: false, description: "页码" })
  @ApiQuery({ name: "pageSize", required: false, description: "每页大小" })
  async getTelRecordsData(@Query() queryDto: TelRecordQueryDto) {
    this.logger.log(`获取电话记录数据: ${JSON.stringify(queryDto)}`);
    return this.statisticsService.getTelRecords(queryDto);
  }

  // 获取任务状态选项API
  @Get("tel-records/task-statuses")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取任务状态选项" })
  async getTaskStatuses() {
    this.logger.log("获取任务状态选项");
    return this.statisticsService.getTaskStatuses();
  }

  // 获取座席用户列表API
  @Get("tel-records/seat-users")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取座席用户列表" })
  async getSeatUsers() {
    this.logger.log("获取座席用户列表");
    return this.statisticsService.getSeatUsers();
  }

  // 获取任务类型选项API
  @Get("tel-records/task-types")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取任务类型选项" })
  async getTaskTypes() {
    this.logger.log("获取任务类型选项");
    return this.statisticsService.getTaskTypes();
  }

  // 渲染随访统计报表页面
  @Get("followup-statistics")
  @Render("statistics/followup-statistics")
  async renderFollowupStatisticsPage(@Req() req) {
    this.logger.log("Rendering followup-statistics page");
    return {
      session: req.session,
      currentPage: "followup-statistics",
    };
  }

  // 渲染随访任务修改记录页面
  @Get("followup-operation-log")
  @UseGuards(AuthGuard)
  @Render("statistics/followup-operation-log")
  async renderFollowupOperationLogPage(@Req() req) {
    this.logger.log("Rendering followup-operation-log page");
    return { session: req.session, currentPage: "followup-operation-log" };
  }

  // 获取随访任务修改记录数据（分页）
  @Get("followup-operation-log/data")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取随访任务修改记录（分页）" })
  async getFollowupOperationLogData(
    @Query("page") page = "1",
    @Query("pageSize") pageSize = "10",
    @Query("startDate") startDate?: string,
    @Query("endDate") endDate?: string
  ) {
    const p = Math.max(1, parseInt(page as string, 10) || 1);
    // enforce fixed page size of 10
    const ps = 10;
    const offset = (p - 1) * ps;

    // build where clause for create_time filtering
    let whereClause = "";
    const params: any[] = [];
    if (startDate) {
      whereClause += " AND create_time >= ?";
      params.push(startDate + " 00:00:00");
    }
    if (endDate) {
      whereClause += " AND create_time <= ?";
      params.push(endDate + " 23:59:59");
    }

    const query = `
      SELECT id, task_id, operator_id, operator_name, description, create_time
      FROM Followup_Task_Operation_Log
      WHERE 1=1 ${whereClause}
      ORDER BY create_time DESC
      LIMIT ? OFFSET ?
    `;
    const countQuery = `SELECT COUNT(*) as total FROM Followup_Task_Operation_Log WHERE 1=1 ${whereClause}`;

    try {
      const items = await this.dataSource.query(query, [...params, ps, offset]);
      const countRes = await this.dataSource.query(countQuery, params);
      const total = countRes && countRes[0] ? Number(countRes[0].total) : 0;
      return {
        code: 200,
        message: "ok",
        data: {
          items,
          page: p,
          pageSize: ps,
          total,
          totalPages: Math.ceil(total / ps),
        },
      };
    } catch (error) {
      this.logger.error("获取随访任务修改记录失败", error.stack);
      return { code: 500, message: "查询失败", error: error.message };
    }
  }

  // 获取指定随访任务的操作记录（按时间正序）
  @Get("followup-operation-log/task/:taskId")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取指定随访任务的操作记录（按时间正序）" })
  async getFollowupOperationLogsByTask(@Param("taskId") taskId: string) {
    if (!taskId) {
      return { code: 400, message: "taskId 必填" };
    }
    const query = `
      SELECT id, task_id, operator_id, operator_name, description, create_time
      FROM Followup_Task_Operation_Log
      WHERE task_id = ?
      ORDER BY create_time ASC
    `;
    try {
      const items = await this.dataSource.query(query, [taskId]);
      return { code: 200, message: "ok", data: items || [] };
    } catch (error) {
      this.logger.error(
        `获取随访任务 ${taskId} 的操作记录失败`,
        error.stack
      );
      return { code: 500, message: "查询失败", error: error.message };
    }
  }

  // 获取随访统计报表数据API
  @Get("followup-statistics/data")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取随访统计报表数据" })
  @ApiQuery({
    name: "startDate",
    required: true,
    description: "开始日期，格式：YYYY-MM-DD",
  })
  @ApiQuery({
    name: "endDate",
    required: true,
    description: "结束日期，格式：YYYY-MM-DD",
  })
  @ApiQuery({
    name: "dictIds",
    required: false,
    description: "任务类型ID，多个用逗号分隔",
  })
  async getFollowupStatisticsData(@Query() query: FollowupStatisticsQueryDto) {
    this.logger.log("获取随访统计报表数据", JSON.stringify(query));

    try {
      const data = await this.statisticsService.getFollowupStatistics(query);
      return {
        code: 200,
        message: "获取成功",
        data,
      };
    } catch (error) {
      this.logger.error("获取随访统计报表数据失败", error.stack);
      return {
        code: 500,
        message: "获取失败",
        error: error.message,
      };
    }
  }

  // 获取任务类型选项（用于随访统计报表筛选）
  @Get("followup-statistics/task-types")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取任务类型选项（用于随访统计报表筛选）" })
  async getFollowupStatisticsTaskTypes() {
    this.logger.log("获取随访统计报表任务类型选项");
    return this.statisticsService.getTaskTypes();
  }

  // 获取随访记录明细数据API
  @Get("followup-records/data")
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: "获取随访记录明细" })
  @ApiQuery({ name: "startMonth", required: false, description: "开始月份" })
  @ApiQuery({ name: "endMonth", required: false, description: "结束月份" })
  @ApiQuery({ name: "dictIds", required: false, description: "任务类型ID" })
  @ApiQuery({ name: "staffIds", required: false, description: "员工ID" })
  @ApiQuery({ name: "page", required: false, description: "页码" })
  @ApiQuery({ name: "pageSize", required: false, description: "每页大小" })
  async getFollowupRecordsData(@Query() queryDto: FollowupRecordsQueryDto) {
    this.logger.log(`获取随访记录明细: ${JSON.stringify(queryDto)}`);
    return this.statisticsService.getFollowupRecordsDetail(queryDto);
  }

  // ===== 移动端页面路由 =====

  // 渲染移动端随访统计报表页面
  @Get("mobile-followup-statistics")
  @Render("statistics/mobile-followup-statistics")
  async renderMobileFollowupStatisticsPage(@Req() req) {
    this.logger.log("Rendering mobile followup-statistics page");
    return {
      session: req.session,
      currentPage: "mobile-followup-statistics",
    };
  }

  // 渲染移动端随访电话记录页面
  @Get("mobile-tel-records")
  @Render("statistics/mobile-tel-records")
  async renderMobileTelRecordsPage(@Req() req) {
    this.logger.log("Rendering mobile tel-records page");
    return {
      session: req.session,
      currentPage: "mobile-tel-records",
    };
  }

  // ===== 审核报表统计路由 =====

  /**
   * 渲染审核报表统计页面
   * GET /statistics/audit-report
   */
  @Get("audit-report")
  @Render("statistics/audit-report")
  async renderAuditReportPage(@Req() req) {
    this.logger.log("Rendering audit-report page");
    return {
      session: req.session,
      user: {
        id: req.session?.["userId"] || null,
        name: req.session?.["userName"] || "用户",
        role: req.session?.["userRole"] || "健管师",
      },
      currentPage: "statistics",
      systemConfig: {},
    };
  }
}
