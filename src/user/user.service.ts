import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@nestjs/typeorm';
import {
  Repository,
  FindOptionsWhere,
  FindOneOptions,
  FindOptionsRelations,
  FindOptionsSelect,
  EntityManager,
} from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Group } from '../groups/entities/group.entity';
import { Campus } from '../campus/entities/campus.entity';
import { Department } from '../department/entities/department.entity';
import { StaffPosition } from '../position/entities/staff-position.entity';
import { createHash } from 'crypto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {}

  private readonly relations: FindOptionsRelations<User> = {
    group: true,
    campus: true,
    department: true,
    position: true,
  };

  private readonly select: FindOptionsSelect<User> = {
    ID: true,
    username: true,
    name: true,
    phone: true,
    enable: true,
    group: {
      ID: true,
      name: true,
    },
    campus: {
      ID: true,
      name: true,
    },
    department: {
      ID: true,
      name: true,
    },
    position: {
      ID: true,
      name: true,
    },
  };

  private hashPassword(password: string): string {
    return createHash('sha256').update(password).digest('hex');
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create({
      ...createUserDto,
      password: this.hashPassword(createUserDto.password),
      enable: true,
    });
    return this.userRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return this.userRepository.find({
      relations: {
        group: true,
        campus: true,
        department: true,
        position: true,
      },
      select: {
        ID: true,
        username: true,
        name: true,
        phone: true,
        enable: true,
        group: {
          ID: true,
          name: true,
        },
        campus: {
          ID: true,
          name: true,
        },
        department: {
          ID: true,
          name: true,
        },
        position: {
          ID: true,
          name: true,
        },
      },
    });
  }

  async findOne(id: number): Promise<User> {
    return this.userRepository.findOne({
      where: { ID: id },
      relations: {
        group: true,
        campus: true,
        department: true,
        position: true,
      },
      select: {
        ID: true,
        username: true,
        name: true,
        phone: true,
        enable: true,
        group: {
          ID: true,
          name: true,
        },
        campus: {
          ID: true,
          name: true,
        },
        department: {
          ID: true,
          name: true,
        },
        position: {
          ID: true,
          name: true,
        },
      },
    });
  }

  async findOneWithPosition(id: number): Promise<User> {
    return this.findOne(id);
  }

  async findByUsername(username: string): Promise<User> {
    return this.userRepository.findOne({
      where: { username },
      relations: ['position'],
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.userRepository.findOne({ where: { ID: id } });
    if (!user) {
      throw new Error('User not found');
    }

    Object.assign(user, {
      ...updateUserDto,
      // 如果提供了密码，则更新密码
      ...(updateUserDto.password && {
        password: this.hashPassword(updateUserDto.password),
      }),
    });

    return this.userRepository.save(user);
  }

  async remove(id: number): Promise<void> {
    await this.userRepository.delete({ ID: id });
  }

  async toggleEnable(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { ID: id } });
    if (!user) {
      throw new Error('User not found');
    }

    user.enable = !user.enable;
    return this.userRepository.save(user);
  }

  async changePassword(id: number, password: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { ID: id } });
    if (!user) {
      throw new Error('User not found');
    }

    user.password = this.hashPassword(password);
    await this.userRepository.save(user);
  }

  async findDoctors(): Promise<User[]> {
    return this.userRepository.find({
      where: {
        position: { ID: 2 },
        enable: true,
      },
      relations: {
        group: true,
        campus: true,
        department: true,
        position: true,
      },
      select: {
        ID: true,
        username: true,
        name: true,
        phone: true,
        enable: true,
        group: {
          ID: true,
          name: true,
        },
        campus: {
          ID: true,
          name: true,
        },
        department: {
          ID: true,
          name: true,
        },
        position: {
          ID: true,
          name: true,
        },
      },
    });
  }

  async validateUser(username: string, password: string): Promise<User | null> {
    const user = await this.findByUsername(username);
    if (user && user.password === this.hashPassword(password)) {
      return user;
    }
    return null;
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

  async updatePassword(ID: number, password: string): Promise<void> {
    const user = await this.findOne(ID);
    if (!user) {
      return;
    }
    user.password = this.hashPassword(password);
    await this.userRepository.save(user);
  }
}
