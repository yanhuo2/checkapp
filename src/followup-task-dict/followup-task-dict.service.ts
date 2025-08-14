import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CreateFollowupTaskDictDto } from "./dto/create-followup-task-dict.dto";
import { UpdateFollowupTaskDictDto } from "./dto/update-followup-task-dict.dto";
import { FollowupTaskDict } from "./entities/followup-task-dict.entity";

@Injectable()
export class FollowupTaskDictService {
  constructor(
    @InjectRepository(FollowupTaskDict)
    private followupTaskDictRepository: Repository<FollowupTaskDict>
  ) {}

  async create(
    createFollowupTaskDictDto: CreateFollowupTaskDictDto
  ): Promise<FollowupTaskDict> {
    const taskDict = this.followupTaskDictRepository.create({
      ...createFollowupTaskDictDto,
      create_time: new Date(),
      update_time: new Date(),
    });
    return this.followupTaskDictRepository.save(taskDict);
  }

  async findAll(): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictRepository.find({
      order: {
        sort_order: "ASC",
        id: "ASC",
      },
      where: {
        is_active: 1,
      },
    });
  }

  async findAllCategories(): Promise<any[]> {
    const categories = await this.followupTaskDictRepository
      .createQueryBuilder("dict")
      .select("dict.category", "category")
      .addSelect("COUNT(dict.id)", "count")
      .where("dict.is_active = :isActive", { isActive: 1 })
      .groupBy("dict.category")
      .orderBy("dict.sort_order", "ASC")
      .getRawMany();

    return categories;
  }

  async findByCategory(category: string): Promise<FollowupTaskDict[]> {
    return this.followupTaskDictRepository.find({
      where: { category, is_active: 1 },
      order: { sort_order: "ASC" },
    });
  }

  async findOne(id: number): Promise<FollowupTaskDict> {
    const taskDict = await this.followupTaskDictRepository.findOne({
      where: { id },
    });

    if (!taskDict) {
      throw new NotFoundException(`随访任务字典ID ${id} 不存在`);
    }

    return taskDict;
  }

  async update(
    id: number,
    updateFollowupTaskDictDto: UpdateFollowupTaskDictDto
  ): Promise<FollowupTaskDict> {
    const taskDict = await this.findOne(id);

    Object.assign(taskDict, {
      ...updateFollowupTaskDictDto,
      update_time: new Date(),
    });

    return this.followupTaskDictRepository.save(taskDict);
  }

  async remove(id: number): Promise<void> {
    const result = await this.followupTaskDictRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`随访任务字典ID ${id} 不存在`);
    }
  }
}
