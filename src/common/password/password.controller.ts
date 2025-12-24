import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PasswordValidationService } from './password-validation.service';

/**
 * 密码策略控制器
 */
@ApiTags('密码策略')
@Controller('api/password')
export class PasswordController {
  constructor(
    private readonly passwordValidationService: PasswordValidationService,
  ) {}

  @Get('policy')
  @ApiOperation({ summary: '获取密码策略' })
  @ApiResponse({ status: 200, description: '返回密码策略配置' })
  async getPasswordPolicy() {
    const policy = await this.passwordValidationService.getPasswordPolicy();
    const description = await this.passwordValidationService.getPasswordPolicyDescription();
    
    return {
      ...policy,
      description,
    };
  }

  @Post('validate')
  @ApiOperation({ summary: '验证密码是否符合策略' })
  @ApiResponse({ status: 200, description: '返回验证结果' })
  async validatePassword(@Body('password') password: string) {
    return await this.passwordValidationService.validatePasswordComplete(password);
  }
}
