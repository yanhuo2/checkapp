import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PromptEditorAuthService {
  private readonly logger = new Logger(PromptEditorAuthService.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * 验证密码是否正确
   */
  verifyPassword(inputPassword: string): boolean {
    const correctPassword = this.configService.get<string>('PROMPT_EDITOR_PASSWORD');
    
    if (!correctPassword) {
      this.logger.error('未配置 PROMPT_EDITOR_PASSWORD 环境变量');
      return false;
    }

    const isValid = inputPassword === correctPassword;
    
    if (isValid) {
      this.logger.log('提示词编辑器密码验证成功');
    } else {
      this.logger.warn('提示词编辑器密码验证失败');
    }

    return isValid;
  }

  /**
   * 检查授权状态是否有效（24小时内）
   */
  checkAuthorization(session: any): boolean {
    if (!session.promptEditorAuthorized) {
      return false;
    }

    if (!session.promptEditorAuthorizedAt) {
      return false;
    }

    // 检查是否在24小时内
    const now = new Date();
    const authorizedAt = new Date(session.promptEditorAuthorizedAt);
    const hoursPassed = (now.getTime() - authorizedAt.getTime()) / (1000 * 60 * 60);

    if (hoursPassed > 24) {
      this.logger.log(`提示词编辑器授权已过期，已过 ${hoursPassed.toFixed(2)} 小时`);
      return false;
    }

    this.logger.log(`提示词编辑器授权有效，剩余 ${(24 - hoursPassed).toFixed(2)} 小时`);
    return true;
  }

  /**
   * 设置授权状态
   */
  setAuthorization(session: any): void {
    session.promptEditorAuthorized = true;
    session.promptEditorAuthorizedAt = new Date();
    this.logger.log('已设置提示词编辑器授权状态');
  }
}
