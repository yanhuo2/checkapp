import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    
    // 检查是否是API请求
    const isApiRequest = request.path.startsWith('/api/');
    
    // 检查会话是否有效
    const isSessionValid = request.session && request.session.userId;
    
    console.log(`[AuthGuard] 请求路径: ${request.path}, API请求: ${isApiRequest}, 会话有效: ${isSessionValid}`);
    console.log(`[AuthGuard] 会话信息:`, request.session);
    console.log(`请求参数`, request)
    
    // 临时允许所有请求通过，用于调试
    console.log('[AuthGuard] 临时允许所有请求通过');
    return true;
    
    // 如果是API请求，直接返回会话状态
    if (isApiRequest) {
      return isSessionValid;
    }
    
    // 如果不是API请求且会话无效，但是已经在登录页面，允许访问
    if (!isSessionValid && (request.path === '/login' || request.path === '/')) {
      console.log('[AuthGuard] 允许访问登录页面');
      return true;
    }
    
    // 如果不是API请求且会话无效，不直接重定向，而是让请求继续
    // 在控制器中会处理未登录状态，返回带有标记的响应
    if (!isSessionValid) {
      console.log('[AuthGuard] 会话无效，但允许请求继续，控制器将处理未登录状态');
      // 在请求对象中添加标记，表示需要登录
      request.needLogin = true;
      return true;
    }
    
    return true;
  }
}
