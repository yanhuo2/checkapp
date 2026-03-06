import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { AuthRepository } from './auth.repository';
import { Auth } from './entities/auth.entity';
import { createHash, createHmac } from 'crypto';
import { PasswordValidationService } from '../common/password/password-validation.service';
import { isNonceUsed, markNonceUsed } from './sso-token.store';

/** SSO Token 有效期：5 分钟 */
const SSO_TOKEN_TTL_MS = 5 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly passwordValidationService: PasswordValidationService,
  ) {}

  private hashPassword(password: string): string {
    return createHash('sha256').update(password).digest('hex');
  }

  async register(auth: Partial<Auth>): Promise<Auth> {
    const newUser = this.authRepository.create({
      ...auth,
      Password: this.hashPassword(auth.Password || auth.password),
    });
    return this.authRepository.save(newUser);
  }

  async login(auth: Partial<Auth>): Promise<Auth & { forceChangePassword?: boolean }> {
    const { userName, password } = auth;

    if (!userName || !password) {
      throw new UnauthorizedException('用户名和密码不能为空');
    }

    console.log('Login attempt:', { userName });

    const hashedPassword = this.hashPassword(password);

    const user = await this.authRepository.findOne({
      where: {
        Username: userName,
        Password: hashedPassword,
        Enable: 1,
      },
    });

    console.log('User found:', user ? 'yes' : 'no');

    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }

    // 检查是否使用弱密码
    const isWeak = await this.passwordValidationService.isWeakPassword(password);
    if (isWeak) {
      // 标记用户需要强制修改密码
      await this.authRepository.update(
        { ID: user.ID },
        { force_change_password: 1 } as any,
      );
      
      // 返回用户信息，并添加forceChangePassword标记
      return Object.assign(user, { forceChangePassword: true });
    }

    return user;
  }

  async findAll(): Promise<Auth[]> {
    return this.authRepository.find();
  }

  async findOne(id: number): Promise<Auth | null> {
    return this.authRepository.findOneBy({ ID: id });
  }

  async update(id: number, auth: Partial<Auth>): Promise<Auth> {
    await this.authRepository.update({ ID: id }, auth);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.authRepository.delete({ ID: id });
  }

  /**
   * 验证 SSO 令牌，验证通过后返回本库对应用户
   * @param username 用户名
   * @param timestamp 生成时间戳（毫秒字符串）
   * @param nonce 随机字符串（防重放）
   * @param token HMAC-SHA256 签名
   */
  async validateSsoToken({
    username,
    timestamp,
    nonce,
    token,
  }: {
    username: string;
    timestamp: string;
    nonce: string;
    token: string;
  }): Promise<Auth> {
    const secret = process.env.SSO_SHARED_SECRET;
    if (!secret) {
      throw new UnauthorizedException('SSO 未配置共享密钥');
    }
    const payload = `${username}:${timestamp}:${nonce}`;
    const expected = createHmac('sha256', secret).update(payload).digest('hex');
    if (expected !== token) {
      throw new UnauthorizedException('SSO 令牌签名无效');
    }
    const ts = parseInt(timestamp, 10);
    if (isNaN(ts) || Date.now() - ts > SSO_TOKEN_TTL_MS) {
      throw new UnauthorizedException('SSO 令牌已过期');
    }
    if (isNonceUsed(nonce)) {
      throw new UnauthorizedException('SSO 令牌已被使用');
    }
    markNonceUsed(nonce, ts);
    const user = await this.authRepository.findOne({
      where: { Username: username, Enable: 1 },
    });
    if (!user) {
      throw new UnauthorizedException('用户不存在或已被禁用');
    }
    return user;
  }

  /**
   * 验证用户密码是否正确
   */
  async validateUserPassword(userId: number, password: string): Promise<boolean> {
    const user = await this.authRepository.findOne({
      where: { ID: userId },
    });

    if (!user) {
      return false;
    }

    const hashedPassword = this.hashPassword(password);
    return user.Password === hashedPassword;
  }

  /**
   * 修改用户密码（强制修改密码时使用）
   */
  async forceChangePassword(
    userId: number,
    newPassword: string,
  ): Promise<void> {
    // 验证新密码是否符合策略
    const validationResult = await this.passwordValidationService.validatePasswordComplete(newPassword);
    
    if (!validationResult.isValid) {
      throw new BadRequestException(validationResult.errors.join('；'));
    }

    // 更新密码并清除强制修改标记
    const hashedPassword = this.hashPassword(newPassword);
    await this.authRepository.update(
      { ID: userId },
      { 
        Password: hashedPassword,
        force_change_password: 0,
      } as any,
    );
  }
}
