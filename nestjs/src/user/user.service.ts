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
    return this.userRepository.find();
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

  async findDoctors(): Promise<User[]> {
    try {
      console.log('Finding doctors in service');
      const doctors = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.position', 'position')
        .where('position.id = :positionId', { positionId: 2 })
        .andWhere('user.enable = :enable', { enable: true })
        .select([
          'user.id as ID',
          'user.name as Name',
          'position.id as positionId',
          'position.name as positionName'
        ])
        .getRawMany();
      
      console.log('Found doctors:', JSON.stringify(doctors, null, 2));
      return doctors;
    } catch (error) {
      console.error('Error in findDoctors:', error);
      throw new Error(`Failed to find doctors: ${error.message}`);
    }
  }
}
