import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthService } from '../../auth/auth.service';

/**
 * 随访任务字典权限守卫
 * 控制不同角色对随访任务字典的操作权限
 */
@Injectable()
export class FollowupTaskDictGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 获取请求对象
    const request = context.switchToHttp().getRequest();
    
    // 检查会话是否有效
    if (!request.session || !request.session.userId) {
      console.log('[FollowupTaskDictGuard] 用户未登录');
      throw new ForbiddenException('用户未登录');
    }

    // 从会话中获取用户信息
    const userId = request.session.userId;
    const userRole = request.session.userRole;
    const positionId = request.session.positionId;
    
    console.log(`[FollowupTaskDictGuard] 用户ID: ${userId}, 角色: ${userRole}, 职位ID: ${positionId}`);
    
    // 定义角色权限
    const roles = {
      SUPER_ADMIN: 1,      // 系统管理员
      HEALTH_MANAGER: 2,   // 健管师
      SERVICE_STAFF: 3,    // 客服专员
    };

    // 检查用户是否有访问权限
    let hasPermission = false;
    
    if (positionId) {
      // 根据职位ID判断权限
      hasPermission = positionId === roles.SUPER_ADMIN || positionId === roles.HEALTH_MANAGER;
      console.log(`[FollowupTaskDictGuard] 根据职位ID判断权限: ${hasPermission}`);
    } else if (userRole) {
      // 根据角色名称判断权限
      hasPermission = userRole.includes('管理员') || userRole.includes('健管师') || userRole.includes('健康管理师');
      console.log(`[FollowupTaskDictGuard] 根据角色名称判断权限: ${hasPermission}`);
    } else {
      // 如果都没有，默认允许访问，避免过度限制
      hasPermission = true;
      console.log('[FollowupTaskDictGuard] 默认允许访问');
    }

    if (!hasPermission) {
      console.log('[FollowupTaskDictGuard] 权限检查失败');
      throw new ForbiddenException('您没有权限访问随访任务类别设置功能');
    }

    // 获取请求方法
    const method = request.method;
    console.log(`[FollowupTaskDictGuard] 请求方法: ${method}`);
    
    // 健管师不能执行删除操作
    if ((positionId === roles.HEALTH_MANAGER || userRole?.includes('健管师') || userRole?.includes('健康管理师')) && method === 'DELETE') {
      console.log('[FollowupTaskDictGuard] 健管师尝试删除操作，拒绝');
      throw new ForbiddenException('健管师没有删除权限');
    }

    console.log('[FollowupTaskDictGuard] 权限检查通过');
    return true;
  }
}

/**
 * 权限装饰器
 * 用于标记需要特定权限的方法
 */
export const RequireFollowupTaskDictPermission = () => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    // 这里可以添加更细粒度的权限控制逻辑
    return descriptor;
  };
};
