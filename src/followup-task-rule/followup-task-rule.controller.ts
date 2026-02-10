import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Logger,
  ParseIntPipe,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
} from "@nestjs/swagger";
import { RuleConfigService } from "./services/rule-config.service";
import { RuleExecutorService } from "./services/rule-executor.service";
import { ScriptExecutorService } from "./services/script-executor.service";

/**
 * 随访任务规则管理控制器
 */
@ApiTags("随访任务规则")
@Controller("followup-task-rule")
export class FollowupTaskRuleController {
  private readonly logger = new Logger(FollowupTaskRuleController.name);

  constructor(
    private readonly ruleConfigService: RuleConfigService,
    private readonly ruleExecutor: RuleExecutorService,
    private readonly scriptExecutor: ScriptExecutorService
  ) {}

  /**
   * 获取所有规则列表
   */
  @Get()
  @ApiOperation({ summary: "获取规则列表" })
  @ApiQuery({ name: "triggerType", required: false, description: "触发类型" })
  @ApiQuery({ name: "enabled", required: false, description: "是否启用" })
  @ApiResponse({ status: 200, description: "成功" })
  async findAll(
    @Query("triggerType") triggerType?: string,
    @Query("enabled") enabled?: string
  ) {
    try {
      const where: any = {};

      if (triggerType) {
        where.trigger_type = triggerType;
      }

      if (enabled !== undefined) {
        where.enabled = enabled === "true";
      }

      const rules = await this.ruleConfigService.findAll(where);

      return {
        success: true,
        data: rules,
        total: rules.length,
      };
    } catch (error) {
      this.logger.error(`获取规则列表失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "获取规则列表失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取单个规则详情
   */
  @Get(":id")
  @ApiOperation({ summary: "获取规则详情" })
  @ApiParam({ name: "id", description: "规则ID" })
  @ApiResponse({ status: 200, description: "成功" })
  @ApiResponse({ status: 404, description: "规则不存在" })
  async findOne(@Param("id", ParseIntPipe) id: number) {
    try {
      const rule = await this.ruleConfigService.findOne(id);

      if (!rule) {
        throw new HttpException(
          {
            success: false,
            message: "规则不存在",
          },
          HttpStatus.NOT_FOUND
        );
      }

      return {
        success: true,
        data: rule,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`获取规则详情失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "获取规则详情失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 创建新规则
   */
  @Post()
  @ApiOperation({ summary: "创建规则" })
  @ApiResponse({ status: 201, description: "创建成功" })
  @ApiResponse({ status: 400, description: "参数错误" })
  async create(@Body() createDto: any) {
    try {
      // 验证脚本语法
      if (createDto.script) {
        try {
          await this.scriptExecutor.validateScript(createDto.script);
        } catch (scriptError) {
          throw new HttpException(
            {
              success: false,
              message: "脚本语法错误",
              error: scriptError.message,
            },
            HttpStatus.BAD_REQUEST
          );
        }
      }

      const rule = await this.ruleConfigService.create(createDto);

      this.logger.log(`创建规则成功: ID=${rule.id}, 描述=${rule.description}`);

      return {
        success: true,
        message: "创建成功",
        data: rule,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`创建规则失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "创建规则失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 更新规则
   */
  @Put(":id")
  @ApiOperation({ summary: "更新规则" })
  @ApiParam({ name: "id", description: "规则ID" })
  @ApiResponse({ status: 200, description: "更新成功" })
  @ApiResponse({ status: 404, description: "规则不存在" })
  async update(@Param("id", ParseIntPipe) id: number, @Body() updateDto: any) {
    try {
      // 验证规则是否存在
      const existingRule = await this.ruleConfigService.findOne(id);
      if (!existingRule) {
        throw new HttpException(
          {
            success: false,
            message: "规则不存在",
          },
          HttpStatus.NOT_FOUND
        );
      }

      // 验证脚本语法
      if (updateDto.script) {
        try {
          await this.scriptExecutor.validateScript(updateDto.script);
        } catch (scriptError) {
          throw new HttpException(
            {
              success: false,
              message: "脚本语法错误",
              error: scriptError.message,
            },
            HttpStatus.BAD_REQUEST
          );
        }
      }

      const rule = await this.ruleConfigService.update(id, updateDto);

      this.logger.log(`更新规则成功: ID=${id}`);

      return {
        success: true,
        message: "更新成功",
        data: rule,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`更新规则失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "更新规则失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 删除规则
   */
  @Delete(":id")
  @ApiOperation({ summary: "删除规则" })
  @ApiParam({ name: "id", description: "规则ID" })
  @ApiResponse({ status: 200, description: "删除成功" })
  @ApiResponse({ status: 404, description: "规则不存在" })
  async remove(@Param("id", ParseIntPipe) id: number) {
    try {
      const existingRule = await this.ruleConfigService.findOne(id);
      if (!existingRule) {
        throw new HttpException(
          {
            success: false,
            message: "规则不存在",
          },
          HttpStatus.NOT_FOUND
        );
      }

      await this.ruleConfigService.remove(id);

      this.logger.log(`删除规则成功: ID=${id}`);

      return {
        success: true,
        message: "删除成功",
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`删除规则失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "删除规则失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 启用/禁用规则
   */
  @Put(":id/toggle")
  @ApiOperation({ summary: "启用/禁用规则" })
  @ApiParam({ name: "id", description: "规则ID" })
  @ApiResponse({ status: 200, description: "操作成功" })
  async toggleEnabled(@Param("id", ParseIntPipe) id: number) {
    try {
      const rule = await this.ruleConfigService.findOne(id);
      if (!rule) {
        throw new HttpException(
          {
            success: false,
            message: "规则不存在",
          },
          HttpStatus.NOT_FOUND
        );
      }

      const updated = await this.ruleConfigService.update(id, {
        enabled: !rule.enabled,
      });

      this.logger.log(`规则${id}已${updated.enabled ? "启用" : "禁用"}`);

      return {
        success: true,
        message: `规则已${updated.enabled ? "启用" : "禁用"}`,
        data: updated,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`切换规则状态失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "操作失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 测试规则脚本
   */
  @Post("test-script")
  @ApiOperation({ summary: "测试规则脚本" })
  @ApiResponse({ status: 200, description: "测试成功" })
  @ApiResponse({ status: 400, description: "脚本错误" })
  async testScript(@Body() testDto: { script: string; context?: any }) {
    try {
      const { script, context } = testDto;

      if (!script) {
        throw new HttpException(
          {
            success: false,
            message: "脚本不能为空",
          },
          HttpStatus.BAD_REQUEST
        );
      }

      // 验证脚本语法
      await this.scriptExecutor.validateScript(script);

      // 如果提供了上下文，执行脚本
      let result = null;
      if (context) {
        result = await this.scriptExecutor.execute(script, context);
      }

      return {
        success: true,
        message: "脚本语法正确",
        data: {
          valid: true,
          result,
        },
      };
    } catch (error) {
      this.logger.warn(`脚本测试失败: ${error.message}`);
      throw new HttpException(
        {
          success: false,
          message: "脚本测试失败",
          error: error.message,
        },
        HttpStatus.BAD_REQUEST
      );
    }
  }

  /**
   * 测试所有规则（用于测试多队列匹配）
   */
  @Post("test-all")
  @ApiOperation({ summary: "测试所有规则" })
  @ApiResponse({ status: 200, description: "测试完成" })
  async testAllRules(@Body() testDto: { orderId: number; username?: string }) {
    try {
      const { orderId, username = "test-all" } = testDto;

      if (!orderId) {
        throw new HttpException(
          {
            success: false,
            message: "订单ID不能为空",
          },
          HttpStatus.BAD_REQUEST
        );
      }

      this.logger.log(`测试所有规则，订单ID=${orderId}`);

      // 执行所有启用的规则
      const results = await this.ruleExecutor.executeForOrderSync(
        orderId,
        username
      );

      return {
        success: true,
        message: "测试完成",
        data: results,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`测试所有规则失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "测试所有规则失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 测试所有定时任务规则
   */
  @Post("test-scheduled")
  @ApiOperation({ summary: "测试所有定时任务规则" })
  @ApiResponse({ status: 200, description: "测试完成" })
  async testScheduledRules(
    @Body() testDto?: { username?: string; testTime?: string }
  ) {
    try {
      const { username = "test-scheduled", testTime } = testDto || {};

      this.logger.log(
        `测试所有定时任务规则${testTime ? `，测试时间: ${testTime}` : ""}`
      );

      // 执行所有启用的定时任务规则，传入测试时间
      const results = await this.ruleExecutor.executeScheduledRules(
        username,
        testTime
      );

      return {
        success: true,
        message: "测试完成",
        data: results,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`测试定时任务规则失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "测试定时任务规则失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 测试单个定时任务规则
   */
  @Post(":id/test-scheduled")
  @ApiOperation({ summary: "测试单个定时任务规则" })
  @ApiParam({ name: "id", description: "规则ID" })
  @ApiResponse({ status: 200, description: "测试完成" })
  async testSingleScheduledRule(
    @Param("id", ParseIntPipe) id: number,
    @Body() testDto?: { username?: string; testTime?: string }
  ) {
    try {
      const { username = "test-scheduled", testTime } = testDto || {};

      this.logger.log(
        `测试定时任务规则 ${id}${testTime ? `，测试时间: ${testTime}` : ""}`
      );

      // 执行单个定时任务规则（service 中会加载规则和关联）
      const result = await this.ruleExecutor.executeSingleScheduledRuleById(
        id,
        username,
        testTime
      );

      return {
        success: true,
        message: "测试完成",
        data: result,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`测试定时任务规则失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "测试定时任务规则失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 手动执行规则
   */
  @Post(":id/execute-manual")
  @ApiOperation({ summary: "手动执行规则" })
  @ApiParam({ name: "id", description: "规则ID" })
  @ApiResponse({ status: 200, description: "执行成功" })
  async executeManualRule(
    @Param("id", ParseIntPipe) id: number,
    @Body() executeDto?: { username?: string; testTime?: string }
  ) {
    try {
      const rule = await this.ruleConfigService.findOne(id);
      if (!rule) {
        throw new HttpException(
          {
            success: false,
            message: "规则不存在",
          },
          HttpStatus.NOT_FOUND
        );
      }

      if (rule.trigger_type !== "MANUAL") {
        throw new HttpException(
          {
            success: false,
            message: "该规则不是手动触发类型",
          },
          HttpStatus.BAD_REQUEST
        );
      }

      const { username = "manual-user", testTime } = executeDto || {};

      this.logger.log(`手动执行规则 ${id}${testTime ? `，测试时间: ${testTime}` : ""}`);

      const result = await this.ruleExecutor.executeManualRule(
        id,
        username,
        testTime
      );

      return {
        success: true,
        message: "执行完成",
        data: result,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`手动执行规则失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "执行规则失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 根据任务类型ID执行规则
   */
  @Post("execute/dict/:dictId")
  @ApiOperation({ summary: "根据任务类型ID执行规则" })
  @ApiParam({ name: "dictId", description: "任务类型ID" })
  @ApiResponse({ status: 200, description: "执行完成" })
  async executeByDictId(
    @Param("dictId", ParseIntPipe) dictId: number,
    @Body()
    executeDto: { orderId?: number; username?: string; testTime?: string }
  ) {
    try {
      const { orderId, username, testTime } = executeDto;

      this.logger.log(`执行任务类型 ${dictId} 的规则`);

      const results = await this.ruleExecutor.executeByDictId(dictId, {
        orderId,
        username,
        testTime,
      });

      return {
        success: true,
        message: "执行完成",
        data: results,
      };
    } catch (error) {
      this.logger.error(
        `执行任务类型 ${dictId} 的规则失败: ${error.message}`,
        error.stack
      );
      throw new HttpException(
        {
          success: false,
          message: "执行规则失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 手动执行单个规则（用于测试）
   */
  @Post(":id/execute")
  @ApiOperation({ summary: "手动执行单个规则" })
  @ApiParam({ name: "id", description: "规则ID" })
  @ApiResponse({ status: 200, description: "执行成功" })
  async executeRule(
    @Param("id", ParseIntPipe) id: number,
    @Body() executeDto: { orderId: number; username?: string }
  ) {
    try {
      const rule = await this.ruleConfigService.findOne(id);
      if (!rule) {
        throw new HttpException(
          {
            success: false,
            message: "规则不存在",
          },
          HttpStatus.NOT_FOUND
        );
      }

      const { orderId, username = "manual-test" } = executeDto;

      if (!orderId) {
        throw new HttpException(
          {
            success: false,
            message: "订单ID不能为空",
          },
          HttpStatus.BAD_REQUEST
        );
      }

      this.logger.log(`手动执行规则${id}，订单ID=${orderId}`);

      // 只执行指定的规则
      const result = await this.ruleExecutor.executeSingleRule(
        rule,
        orderId,
        username
      );

      return {
        success: true,
        message: "执行完成",
        data: result,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`执行规则失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "执行规则失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取规则执行统计
   */
  @Get(":id/statistics")
  @ApiOperation({ summary: "获取规则执行统计" })
  @ApiParam({ name: "id", description: "规则ID" })
  @ApiQuery({ name: "days", required: false, description: "统计天数，默认7天" })
  @ApiResponse({ status: 200, description: "成功" })
  async getStatistics(
    @Param("id", ParseIntPipe) id: number,
    @Query("days") days?: string
  ) {
    try {
      const rule = await this.ruleConfigService.findOne(id);
      if (!rule) {
        throw new HttpException(
          {
            success: false,
            message: "规则不存在",
          },
          HttpStatus.NOT_FOUND
        );
      }

      const statDays = days ? parseInt(days, 10) : 7;
      const statistics = await this.ruleExecutor.getRuleStatistics(
        id,
        statDays
      );

      return {
        success: true,
        data: statistics,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`获取统计数据失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "获取统计数据失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取规则执行日志
   */
  @Get(":id/logs")
  @ApiOperation({ summary: "获取规则执行日志" })
  @ApiParam({ name: "id", description: "规则ID" })
  @ApiQuery({ name: "page", required: false, description: "页码，默认1" })
  @ApiQuery({
    name: "pageSize",
    required: false,
    description: "每页数量，默认20",
  })
  @ApiResponse({ status: 200, description: "成功" })
  async getLogs(
    @Param("id", ParseIntPipe) id: number,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string
  ) {
    try {
      const rule = await this.ruleConfigService.findOne(id);
      if (!rule) {
        throw new HttpException(
          {
            success: false,
            message: "规则不存在",
          },
          HttpStatus.NOT_FOUND
        );
      }

      const currentPage = page ? parseInt(page, 10) : 1;
      const size = pageSize ? parseInt(pageSize, 10) : 20;

      const logs = await this.ruleConfigService.getExecutionLogs(
        id,
        currentPage,
        size
      );

      return {
        success: true,
        data: logs,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(`获取执行日志失败: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          message: "获取执行日志失败",
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
