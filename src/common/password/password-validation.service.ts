import { Injectable } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';
import { SystemConfigService } from '../../system-config/system-config.service';

/**
 * 密码策略配置接口
 */
export interface PasswordPolicy {
  enabled: boolean;
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumber: boolean;
  requireSpecial: boolean;
}

/**
 * 密码验证结果接口
 */
export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * 密码验证服务
 * 负责密码策略验证和弱密码检查
 */
@Injectable()
export class PasswordValidationService {
  constructor(
    private readonly systemConfigService: SystemConfigService,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  /**
   * 获取当前密码策略配置
   */
  async getPasswordPolicy(): Promise<PasswordPolicy> {
    try {
      const [
        enabled,
        minLength,
        requireUppercase,
        requireLowercase,
        requireNumber,
        requireSpecial,
      ] = await Promise.all([
        this.systemConfigService.getConfigValue('password_policy_enabled'),
        this.systemConfigService.getConfigValue('password_min_length'),
        this.systemConfigService.getConfigValue('password_require_uppercase'),
        this.systemConfigService.getConfigValue('password_require_lowercase'),
        this.systemConfigService.getConfigValue('password_require_number'),
        this.systemConfigService.getConfigValue('password_require_special'),
      ]);

      return {
        enabled: enabled === 'true' || enabled === true,
        minLength: parseInt(minLength || '8', 10),
        requireUppercase: requireUppercase === 'true' || requireUppercase === true,
        requireLowercase: requireLowercase === 'true' || requireLowercase === true,
        requireNumber: requireNumber === 'true' || requireNumber === true,
        requireSpecial: requireSpecial === 'true' || requireSpecial === true,
      };
    } catch (error) {
      console.error('获取密码策略失败，使用默认策略:', error);
      return {
        enabled: true,
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumber: true,
        requireSpecial: false,
      };
    }
  }

  /**
   * 验证密码是否符合策略
   * @param password 明文密码
   * @returns 验证结果
   */
  async validatePassword(password: string): Promise<PasswordValidationResult> {
    const errors: string[] = [];
    
    const policy = await this.getPasswordPolicy();
    
    if (!policy.enabled) {
      return { isValid: true, errors: [] };
    }

    if (password.length < policy.minLength) {
      errors.push(`密码长度至少需要${policy.minLength}位`);
    }

    if (policy.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push('密码必须包含至少一个大写字母');
    }

    if (policy.requireLowercase && !/[a-z]/.test(password)) {
      errors.push('密码必须包含至少一个小写字母');
    }

    if (policy.requireNumber && !/[0-9]/.test(password)) {
      errors.push('密码必须包含至少一个数字');
    }

    if (policy.requireSpecial && !/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('密码必须包含至少一个特殊字符');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * 检查是否为弱密码
   * @param password 明文密码
   * @returns 是否为弱密码
   */
  async isWeakPassword(password: string): Promise<boolean> {
    try {
      const weakPasswordCheckEnabled = await this.systemConfigService.getConfigValue(
        'weak_password_check_enabled',
      );

      if (weakPasswordCheckEnabled !== 'true' && weakPasswordCheckEnabled !== true) {
        return false;
      }

      const result = await this.entityManager.query(
        'SELECT * FROM weak_password_dict WHERE password = ? AND is_enable = 1 LIMIT 1',
        [password],
      );

      return result && result.length > 0;
    } catch (error) {
      console.error('检查弱密码失败:', error);
      return false;
    }
  }

  /**
   * 获取密码策略说明文本
   * @returns 策略说明
   */
  async getPasswordPolicyDescription(): Promise<string> {
    const policy = await this.getPasswordPolicy();
    
    if (!policy.enabled) {
      return '无密码策略限制';
    }

    const requirements: string[] = [];
    
    requirements.push(`至少${policy.minLength}位`);
    
    if (policy.requireUppercase) {
      requirements.push('包含大写字母');
    }
    
    if (policy.requireLowercase) {
      requirements.push('包含小写字母');
    }
    
    if (policy.requireNumber) {
      requirements.push('包含数字');
    }
    
    if (policy.requireSpecial) {
      requirements.push('包含特殊字符');
    }

    return `密码要求：${requirements.join('、')}`;
  }

  /**
   * 完整验证密码（包括策略和弱密码检查）
   * @param password 明文密码
   * @returns 验证结果
   */
  async validatePasswordComplete(password: string): Promise<PasswordValidationResult> {
    const policyResult = await this.validatePassword(password);
    
    if (!policyResult.isValid) {
      return policyResult;
    }

    const isWeak = await this.isWeakPassword(password);
    
    if (isWeak) {
      return {
        isValid: false,
        errors: ['该密码过于简单，请使用更复杂的密码'],
      };
    }

    return { isValid: true, errors: [] };
  }
}
