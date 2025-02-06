import { Injectable } from '@nestjs/common';
import { InjectRepository, InjectEntityManager } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere, FindOneOptions, FindOptionsRelations, FindOptionsSelect, EntityManager } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Group } from '../groups/entities/group.entity';
import { Campus } from '../campus/entities/campus.entity';
import { Department } from '../department/entities/department.entity';
import { StaffPosition } from '../position/entities/staff-position.entity';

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

  async create(createUserDto: CreateUserDto): Promise<User> {
    const user = this.userRepository.create({
      ...createUserDto,
      enable: true
    });
    return this.userRepository.save(user);
  }

  findAll() {
    return this.userRepository.find({
      relations: {
        group: true,
        campus: true,
        department: true,
        position: true
      }
    });
  }

  findOne(id: number) {
    return this.userRepository.findOne({
      where: { ID: id } as FindOptionsWhere<User>,
      relations: this.relations,
      select: this.select,
    });
  }

  async update(ID: number, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(ID);
    if (!user) {
      return null;
    }
    Object.assign(user, updateUserDto);
    return this.userRepository.save(user);
  }

  async remove(ID: number) {
    const user = await this.findOne(ID);
    if (!user) {
      return null;
    }
    return this.userRepository.remove(user);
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

  async toggleEnable(ID: number) {
    const user = await this.findOne(ID);
    if (!user) {
      return null;
    }
    user.enable = !user.enable;
    return this.userRepository.save(user);
  }

  async changePassword(id: number, password: string): Promise<void> {
    const user = await this.userRepository.findOneBy({ ID: id });
    if (!user) {
      throw new Error('User not found');
    }
    await this.userRepository.update({ ID: id }, { password }); 
  }

  async findDoctors(): Promise<User[]> {
    try {
      return await this.entityManager
        .getRepository(User)
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.group', 'group')
        .leftJoinAndSelect('user.campus', 'campus')
        .leftJoinAndSelect('user.department', 'department')
        .leftJoinAndSelect('user.position', 'position')
        .where('position.ID = :positionId', { positionId: 2 })
        .andWhere('user.enable = :enable', { enable: true })
        .select([
          'user.ID',
          'user.username',
          'user.name',
          'user.phone',
          'user.enable',
          'group.ID',
          'group.name',
          'campus.ID',
          'campus.name',
          'department.ID',
          'department.name',
          'position.ID',
          'position.name'
        ])
        .getMany();
    } catch (error) {
      console.error('Error finding doctors:', error);
      return [];
    }
  }

  async updatePassword(ID: number, password: string): Promise<void> {
    const user = await this.findOne(ID);
    if (!user) {
      return;
    }
    user.password = password;
    await this.userRepository.save(user);
  }
}
