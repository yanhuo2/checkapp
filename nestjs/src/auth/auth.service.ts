import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthRepository } from './auth.repository';
import { Auth } from './entities/auth.entity';
import { createHash } from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
  ) {}

  private hashPassword(password: string): string {
    return createHash('sha256').update(password).digest('hex');
  }

  async register(auth: Partial<Auth>): Promise<Auth> {
    const newUser = this.authRepository.create({
      ...auth,
      Password: this.hashPassword(auth.Password || auth.password)
    });
    return this.authRepository.save(newUser);
  }

  async login(auth: Partial<Auth>): Promise<Auth> {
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
        Enable: 1
      },
    });

    console.log('User found:', user ? 'yes' : 'no');

    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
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
}
