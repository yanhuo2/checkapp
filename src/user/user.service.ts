import { Injectable, BadRequestException } from '@nestjs/common';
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
import { PasswordValidationService } from '../common/password/password-validation.service';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
    private readonly passwordValidationService: PasswordValidationService,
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
    tcccUserId: true,
    canCallOut: true,
    canReceiveCall: true,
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
    // 验证密码是否符合策略
    const validationResult = await this.passwordValidationService.validatePasswordComplete(
      createUserDto.password,
    );
    
    if (!validationResult.isValid) {
      throw new BadRequestException(validationResult.errors.join('；'));
    }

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
        tcccUserId: true,
        canCallOut: true,
        canReceiveCall: true,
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
    // 不使用 select，让 TypeORM 自动转换 tinyint 为 boolean
    return this.userRepository.findOne({
      where: { ID: id },
      relations: {
        group: true,
        campus: true,
        department: true,
        position: true,
      },
    });
  }

  /**
   * 根据用户ID获取用户的座席ID
   * @param userId 用户ID
   * @returns 座席ID
   */
  async getTcccUserIdByUserId(userId: number): Promise<string | null> {
    const user = await this.userRepository.findOne({
      where: { ID: userId },
      select: { tcccUserId: true },
    });
    return user?.tcccUserId || null;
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

  /**
   * 根据用户ID更新用户的座席ID
   * @param id 用户ID
   * @param tcccUserId 座席ID
   * @returns 更新后的用户
   */
  async updateTcccUserIdByUserId(id: number, tcccUserId: string): Promise<User> {
    const user = await this.userRepository.findOne({ where: { ID: id } });
    if (!user) {
      throw new Error('User not found');
    }
    user.tcccUserId = tcccUserId;
    return this.userRepository.save(user);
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

    // 验证密码是否符合策略
    const validationResult = await this.passwordValidationService.validatePasswordComplete(password);
    
    if (!validationResult.isValid) {
      throw new BadRequestException(validationResult.errors.join('；'));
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
        tcccUserId: true,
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

  /**
   * 查找健管师用户
   * @returns 健管师用户列表
   */
  async findHealthManagers(): Promise<User[]> {
    try {
      console.log('开始查找健管师用户...');
      
      // 直接使用原生SQL查询避免TypeORM的复杂性
      const query = `
        SELECT U.ID, U.Name, U.Username, U.Phone, U.Enable
        FROM User U 
        LEFT JOIN Staff_Position sp ON U.PositionID = sp.ID 
        WHERE sp.Name = '健管师' AND U.Enable = 1
      `;
      
      console.log('执行SQL查询:', query);
      const rawResults = await this.userRepository.manager.query(query);
      console.log('查询结果:', rawResults);
      
      // 转换为简单对象
      return rawResults.map(row => ({
        ID: row.ID,
        name: row.Name,
        username: row.Username,
        phone: row.Phone,
        enable: row.Enable,
      })) as User[];
    } catch (error) {
      console.error('查找健管师用户失败:', error);
      throw new Error('查找健管师用户失败: ' + error.message);
    }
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

    // 验证密码是否符合策略
    const validationResult = await this.passwordValidationService.validatePasswordComplete(password);
    
    if (!validationResult.isValid) {
      throw new BadRequestException(validationResult.errors.join('；'));
    }

    user.password = this.hashPassword(password);
    await this.userRepository.save(user);
  }
}
