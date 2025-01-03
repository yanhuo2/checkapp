import { Injectable } from '@nestjs/common';
import { AuthRepository } from './auth.repository';
import { Auth } from './entities/auth.entity';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
  ) {}

  async register(auth: Partial<Auth>): Promise<Auth> {
    const newUser = this.authRepository.create(auth);
    return this.authRepository.save(newUser);
  }

  async login(auth: Partial<Auth>): Promise<Auth | null> {
    const user = await this.authRepository.findOne({
      where: { 
        Username: auth.userName || auth.Username,
        Password: auth.password || auth.Password 
      },
    });
    return user || null;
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
