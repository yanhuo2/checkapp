import { Controller, Post, Get, Body, Req, Param, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { TcccService } from './tccc.service';
import { 
  CreateSDKLoginTokenResponse,
  CreateAutoCalloutTaskRequest,
  CreateAutoCalloutTaskResponse,
  NumberInfo,
  DescribeAutoCalloutTaskResponse,
} from './interfaces/tccc.interfaces';
import {
  CreateTokenDto,
  CreateAutoCalloutTaskDto,
} from './dto/tccc.dto';
import { UserService } from '../user/user.service';

/**
 * 腾讯云呼叫中心控制器
 * 提供呼叫中心相关的 API 接口
 */
@Controller('tccc')
export class TcccController {
  private readonly logger = new Logger(TcccController.name);

  constructor(
    private readonly tcccService: TcccService,
    private readonly userService: UserService,
  ) {}

  /**
   * 为指定用户创建 TCCC SDK 登录 Token
   * 兼容原有的 /loginTCCC 接口路径
   */
  @Post('login')
  async createLoginToken(@Body() createTokenDto: CreateTokenDto): Promise<CreateSDKLoginTokenResponse> {
    try {
      const { userId } = createTokenDto;
      
      if (!userId) {
        throw new HttpException('缺少必要参数: userId', HttpStatus.BAD_REQUEST);
      }

      if (!this.tcccService.validateConfig()) {
        throw new HttpException('TCCC 配置不完整，请检查环境变量配置', HttpStatus.INTERNAL_SERVER_ERROR);
      }

      return await this.tcccService.createSDKLoginToken(userId);
    } catch (error) {
      this.logger.error(`创建 TCCC 登录 Token 失败: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }
      
      throw new HttpException(
        {
          message: error.message,
          code: error.code || 'TCCC_ERROR',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 兼容原有的 /loginTCCC 接口 - GET 方法
   * 使用当前登录用户的信息创建 Token
   */
  @Get('loginTCCC')
  async loginTCCCGet(@Req() req: any): Promise<CreateSDKLoginTokenResponse> {
    return this.loginTCCCInternal(req);
  }

  /**
   * 兼容原有的 /loginTCCC 接口 - POST 方法
   * 使用当前登录用户的信息创建 Token
   */
  @Post('loginTCCC')
  async loginTCCC(@Req() req: any): Promise<CreateSDKLoginTokenResponse> {
    return this.loginTCCCInternal(req);
  }

  /**
   * 内部方法：处理 loginTCCC 逻辑
   */
  private async loginTCCCInternal(@Req() req: any): Promise<CreateSDKLoginTokenResponse> {
    try {
      // 从session中获取当前用户ID
      const sessionUserId = req.session?.userId;
      
      if (!sessionUserId) {
        throw new HttpException('无法获取用户信息，请先登录', HttpStatus.UNAUTHORIZED);
      }

      // 根据用户ID获取座席ID
      const tcccUserId = await this.userService.getTcccUserIdByUserId(sessionUserId);
      
      if (!tcccUserId) {
        throw new HttpException({
          errMsg: '用户未绑定TCCC座席ID，请联系管理员配置',
          code: 'TcccUserIdNotFound',
          type: 'UserConfigError',
        }, HttpStatus.BAD_REQUEST);
      }
      
      if (!this.tcccService.validateConfig()) {
        throw new HttpException({
          errMsg: 'TCCC服务配置不完整，请检查系统配置',
          code: 'ConfigNotInitialized',
          type: 'NotInitialized',
        }, HttpStatus.INTERNAL_SERVER_ERROR);
      }

      return await this.tcccService.createSDKLoginToken(tcccUserId);
    } catch (error) {
      this.logger.error(`TCCC 登录失败: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }

      // 处理其他类型的错误，确保错误信息能传递到前端
      throw new HttpException(
        {
          errMsg: error.message || 'TCCC登录过程中发生未知错误',
          code: error.code || 'TCCC_ERROR',
          type: 'InternalError',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取 TCCC 配置信息
   */
  @Get('config')
  getConfig() {
    return {
      config: this.tcccService.getConfigInfo(),
      isValid: this.tcccService.validateConfig(),
    };
  }

  /**
   * 健康检查接口
   */
  @Get('health')
  healthCheck() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      tcccConfigValid: this.tcccService.validateConfig(),
    };
  }

  /**
   * 创建自动外呼任务
   */
  @Post('create-auto-callout-task')
  async createAutoCalloutTask(@Body() createTaskDto: CreateAutoCalloutTaskDto, @Req() req: any): Promise<CreateAutoCalloutTaskResponse> {
    try {
      // 检查用户登录状态
      const userId = req.session?.userId;
      if (!userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      const { callees, callers, ivrId, aiAgentId, ...restParams } = createTaskDto;

      if (!callees || callees.length === 0) {
        throw new HttpException('被叫号码列表不能为空', HttpStatus.BAD_REQUEST);
      }

      if (!callers || callers.length === 0) {
        throw new HttpException('主叫号码列表不能为空', HttpStatus.BAD_REQUEST);
      }

      if (!ivrId && !aiAgentId) {
        throw new HttpException('IvrId 或 AIAgentId 必须提供其中一个', HttpStatus.BAD_REQUEST);
      }

      const request: Omit<CreateAutoCalloutTaskRequest, 'SdkAppId'> = {
        Callees: callees,
        Callers: callers,
        IvrId: ivrId,
        AIAgentId: aiAgentId,
        Name: restParams.name,
        Description: restParams.description,
        NotBefore: restParams.notBefore || Math.floor(Date.now() / 1000),
        NotAfter: restParams.notAfter,
        Tries: restParams.tries || 1,
        Variables: restParams.variables,
        UUI: restParams.uui,
        CalleeAttributes: restParams.calleeAttributes,
        TimeZone: restParams.timeZone,
        AvailableTime: restParams.availableTime,
      };

      return await this.tcccService.createAutoCalloutTask(request);
    } catch (error) {
      this.logger.error(`创建自动外呼任务失败: ${error.message}`, error.stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: error.message,
          code: error.code || 'TCCC_ERROR',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 获取可用的主叫号码列表
   */
  @Get('available-callers')
  async getAvailableCallers(@Req() req: any): Promise<NumberInfo[]> {
    try {
      // 检查用户登录状态
      const userId = req.session?.userId;
      if (!userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      return await this.tcccService.getAvailableCallers();
    } catch (error) {
      this.logger.error(`获取可用号码失败: ${error.message}`, error.stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: error.message,
          code: error.code || 'TCCC_ERROR',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * 查询自动外呼任务详情
   */
  @Get('auto-callout-task/:taskId')
  async describeAutoCalloutTask(@Param('taskId') taskId: string, @Req() req: any): Promise<DescribeAutoCalloutTaskResponse> {
    try {
      // 检查用户登录状态
      const userId = req.session?.userId;
      if (!userId) {
        throw new HttpException('用户未登录', HttpStatus.UNAUTHORIZED);
      }

      const taskIdNumber = parseInt(taskId);
      if (isNaN(taskIdNumber)) {
        throw new HttpException('无效的任务ID', HttpStatus.BAD_REQUEST);
      }

      return await this.tcccService.describeAutoCalloutTask(taskIdNumber);
    } catch (error) {
      this.logger.error(`查询自动外呼任务详情失败: ${error.message}`, error.stack);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: error.message,
          code: error.code || 'TCCC_ERROR',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}