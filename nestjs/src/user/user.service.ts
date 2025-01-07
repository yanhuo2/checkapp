import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(user: CreateUserDto): Promise<User> {
    const newUser = this.userRepository.create(user);
    return this.userRepository.save(newUser);
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find({
      relations: ['group', 'department', 'position', 'campus'],
      select: {
        id: true,
        username: true,
        name: true,
        phone: true,
        enable: true,
        group: {
          id: true,
          name: true
        },
        campus: {
          id: true,
          name: true
        },
        department: {
          id: true,
          name: true
        },
        position: {
          id: true,
          name: true
        }
      }
    });
  }

  async findOne(id: number): Promise<User> {
    return this.userRepository.findOneBy({ id });
  }

  async update(id: number, user: Partial<User>): Promise<User> {
    await this.userRepository.update(id, user);
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.userRepository.delete(id);
  }

  async search(query: string): Promise<User[]> {
    try {
      const queryParams = query.split('&').reduce((acc, param) => {
        const [key, value] = param.split('=');
        acc[key] = value;
        return acc;
      }, {});

      return this.userRepository.find({
        where: queryParams,
      });
    } catch (error) {
      throw new Error(error.message);
    }
  }

  async toggleEnable(id: number): Promise<void> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new Error('User not found');
    }
    const newEnable = user.enable === 1 ? 0 : 1;
    await this.userRepository.update(id, { enable: newEnable });
  }

  async changePassword(id: number, password: string): Promise<void> {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new Error('User not found');
    }
    await this.userRepository.update(id, { password });
  }
}
