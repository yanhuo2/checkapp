import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Campus } from './entities/campus.entity';
import { CreateCampusDto } from './dto/create-campus.dto';
import { UpdateCampusDto } from './dto/update-campus.dto';
import { GroupsService } from '../groups/groups.service';

@Injectable()
export class CampusService {
  constructor(
    @InjectRepository(Campus)
    private campusRepository: Repository<Campus>,
    private groupsService: GroupsService,
  ) {}

  async create(createCampusDto: CreateCampusDto) {
    const group = await this.groupsService.findOne(createCampusDto.groupId);
    if (!group) {
      throw new NotFoundException(
        `Group with ID ${createCampusDto.groupId} not found`,
      );
    }

    const campus = this.campusRepository.create(createCampusDto);
    return this.campusRepository.save(campus);
  }

  async findAll(): Promise<Campus[]> {
    return this.campusRepository.find({
      relations: ['group'],
      select: {
        ID: true,
        name: true,
        groupId: true,
      },
    });
  }

  async findOne(id: number): Promise<Campus> {
    return this.campusRepository.findOne({
      where: { ID: id },
      relations: ['group'],
      select: {
        ID: true,
        name: true,
        groupId: true,
      },
    });
  }

  async update(id: number, updateCampusDto: UpdateCampusDto) {
    const campus = await this.campusRepository.findOne({ where: { ID: id } });
    if (!campus) {
      return null;
    }

    if (updateCampusDto.groupId) {
      const group = await this.groupsService.findOne(updateCampusDto.groupId);
      if (!group) {
        throw new NotFoundException(
          `Group with ID ${updateCampusDto.groupId} not found`,
        );
      }
    }

    Object.assign(campus, updateCampusDto);
    return this.campusRepository.save(campus);
  }

  async remove(id: number) {
    const campus = await this.campusRepository.findOne({ where: { ID: id } });
    if (!campus) {
      return null;
    }
    return this.campusRepository.remove(campus);
  }
}
