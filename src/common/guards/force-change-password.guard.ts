import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { Observable } from 'rxjs';

/**
 * 强制修改密码守卫
 * 检查用户是否需要强制修改密码
 * 如果需要，则重定向到密码修改页面
 */
@Injectable()
export class ForceChangePasswordGuard implements CanActivate {
  constructor(
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    
    // 获取当前路径
    const path = request.path;
    
    // 白名单路径（允许访问的页面）
    const whitelist = [
      '/login',
      '/api/auth/login',
      '/api/auth/logout',
      '/change-password',
      '/api/auth/force-change-password',
      '/api/password/policy',
      '/static',
      '/public',
    ];
    
    // 如果是白名单路径，直接通过
    if (whitelist.some(p => path.startsWith(p))) {
      return true;
    }
    
    // 检查用户是否登录
    const userId = request.session?.userId;
    if (!userId) {
      return true; // 未登录，交给其他守卫处理
    }
    
    // 检查用户是否需要强制修改密码
    return this.checkForceChangePassword(userId, response, path);
  }

  /**
   * 检查用户是否需要强制修改密码
   */
  private async checkForceChangePassword(
    userId: number,
    response: any,
    currentPath: string,
  ): Promise<boolean> {
    try {
      const result = await this.entityManager.query(
        'SELECT ID, force_change_password FROM User WHERE ID = ? LIMIT 1',
        [userId],
      );

      if (!result || result.length === 0) {
        return true;
      }

      const user = result[0];

      // 如果需要强制修改密码
      if (user.force_change_password === 1 || user.force_change_password === true) {
        // 如果是API请求，返回特殊状态码
        if (currentPath.startsWith('/api/')) {
          response.status(403).json({
            statusCode: 403,
            message: '您需要修改密码后才能继续使用系统',
            forceChangePassword: true,
            redirectUrl: '/change-password',
          });
          return false;
        }
        
        // 如果是页面请求，重定向到修改密码页面
        response.redirect('/change-password');
        return false;
      }

      return true;
    } catch (error) {
      console.error('检查强制修改密码失败:', error);
      // 出错时允许通过，避免影响正常流程
      return true;
    }
  }
}

