import { Controller, Post, Get, Body, Req, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { TcccService, CreateSDKLoginTokenResponse } from './tccc.service';
import { TcccSeatPoolService } from './tccc-seat-pool.service';
import { UserService } from '../user/user.service';

/**
 * 创建 SDK 登录 Token 的请求 DTO
 */
export interface CreateTokenDto {
  userId: string;
}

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
    private readonly seatPoolService: TcccSeatPoolService,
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

      // 检查用户是否有呼出权限
      const user = await this.userService.findOne(sessionUserId);
      if (!user) {
        throw new HttpException('用户不存在', HttpStatus.NOT_FOUND);
      }

      if (!user.canCallOut) {
        throw new HttpException({
          errMsg: '您没有呼出权限，请联系管理员开通',
          code: 'NoCallOutPermission',
          type: 'PermissionDenied',
        }, HttpStatus.FORBIDDEN);
      }

      // 优先尝试从座席池分配座席
      let tcccUserId = await this.seatPoolService.allocateSeat(sessionUserId);
      
      // 如果座席池没有可用座席，尝试使用用户绑定的座席ID（兼容旧逻辑）
      if (!tcccUserId) {
        tcccUserId = await this.userService.getTcccUserIdByUserId(sessionUserId);
        
        if (!tcccUserId) {
          throw new HttpException({
            errMsg: '当前没有可用座席，请稍后再试或联系管理员',
            code: 'NoAvailableSeat',
            type: 'ResourceUnavailable',
          }, HttpStatus.SERVICE_UNAVAILABLE);
        }
      }
      
      if (!this.tcccService.validateConfig()) {
        throw new HttpException({
          errMsg: 'TCCC服务配置不完整，请检查系统配置',
          code: 'ConfigNotInitialized',
          type: 'NotInitialized',
        }, HttpStatus.INTERNAL_SERVER_ERROR);
      }

      this.logger.log(`用户 ${sessionUserId} 使用座席 ${tcccUserId} 登录TCCC`);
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
   * 用户挂断时释放座席
   */
  @Post('release-seat')
  async releaseSeat(@Req() req: any) {
    try {
      const sessionUserId = req.session?.userId;
      
      if (!sessionUserId) {
        throw new HttpException('无法获取用户信息，请先登录', HttpStatus.UNAUTHORIZED);
      }

      const released = await this.seatPoolService.releaseSeat(sessionUserId);
      
      if (released) {
        this.logger.log(`用户 ${sessionUserId} 释放座席成功`);
        return {
          success: true,
          message: '座席释放成功',
        };
      } else {
        return {
          success: false,
          message: '用户未占用座席',
        };
      }
    } catch (error) {
      this.logger.error(`释放座席失败: ${error.message}`, error.stack);
      
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          success: false,
          message: '释放座席失败',
          error: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
