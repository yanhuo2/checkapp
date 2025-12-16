import { Controller, Post, Get, Body, Session, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PromptEditorAuthService } from './prompt-editor-auth.service';

@ApiTags('prompt-editor-auth')
@Controller('api/prompt-editor')
export class PromptEditorAuthController {
  private readonly logger = new Logger(PromptEditorAuthController.name);

  constructor(
    private readonly promptEditorAuthService: PromptEditorAuthService
  ) {}

  @Post('verify-password')
  @ApiOperation({ summary: '验证提示词编辑器密码' })
  @ApiResponse({ status: 200, description: '验证结果' })
  async verifyPassword(
    @Body() body: { password: string },
    @Session() session: Record<string, any>
  ) {
    this.logger.log('收到提示词编辑器密码验证请求');

    if (!body.password) {
      return {
        success: false,
        message: '密码不能为空'
      };
    }

    const isValid = this.promptEditorAuthService.verifyPassword(body.password);

    if (isValid) {
      // 验证成功，设置 session
      this.promptEditorAuthService.setAuthorization(session);
      return {
        success: true,
        message: '验证成功'
      };
    } else {
      return {
        success: false,
        message: '密码错误'
      };
    }
  }

  @Get('check-auth')
  @ApiOperation({ summary: '检查提示词编辑器授权状态' })
  @ApiResponse({ status: 200, description: '授权状态' })
  async checkAuth(@Session() session: Record<string, any>) {
    this.logger.log('检查提示词编辑器授权状态');

    const isAuthorized = this.promptEditorAuthService.checkAuthorization(session);

    return {
      authorized: isAuthorized
    };
  }
}
