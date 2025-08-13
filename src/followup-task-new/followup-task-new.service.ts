import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Between, Repository } from "typeorm";
import { CreateFollowupTaskNewDto } from "./dto/create-followup-task-new.dto";
import { UpdateFollowupTaskNewDto } from "./dto/update-followup-task-new.dto";
import { FollowupTaskNew } from "./entities/followup-task-new.entity";

@Injectable()
export class FollowupTaskNewService {
  constructor(
    @InjectRepository(FollowupTaskNew)
    private followupTaskNewRepository: Repository<FollowupTaskNew>
  ) {}

  async create(
    createFollowupTaskNewDto: CreateFollowupTaskNewDto
  ): Promise<FollowupTaskNew> {
    const task = this.followupTaskNewRepository.create({
      ...createFollowupTaskNewDto,
      create_time: new Date(),
      update_time: new Date(),
    });
    return this.followupTaskNewRepository.save(task);
  }

  async findAll(): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewRepository.find();
  }

  async findAllWithCustomer(): Promise<any[]> {
    // 使用原生SQL进行连表查询
    const query = `
      SELECT 
        t.*,
        c.ID as customer_ID,
        c.Customer_Number as customer_Customer_Number,
        c.name as customer_name,
        c.gender as customer_gender,
        c.birthday as customer_birthday,
        c.status as customer_status,
        c.email as customer_email,
        c.address as customer_address,
        c.occupation as customer_occupation,
        c.marital_status as customer_marital_status,
        c.insurance_type as customer_insurance_type,
        c.blood_type as customer_blood_type,
        c.emergency_contact as customer_emergency_contact,
        c.emergency_phone as customer_emergency_phone,
        cp.Phone as customer_phone
      FROM Followup_Task_New t
      LEFT JOIN Customer c ON t.customer_id = c.ID
      LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
      ORDER BY t.scheduled_time DESC, t.priority DESC
    `;

    const results = await this.followupTaskNewRepository.query(query);
    
    // 转换结果格式
    return results.map(row => {
      const task = {
        id: row.id,
        dict_id: row.dict_id,
        customer_id: row.customer_id,
        staff_id: row.staff_id,
        status: row.status,
        priority: row.priority,
        scheduled_time: row.scheduled_time,
        completed_time: row.completed_time,
        call_duration: row.call_duration,
        result: row.result,
        contact_method: row.contact_method,
        next_followup_time: row.next_followup_time,
        customer_rate: row.customer_rate,
        has_recording: row.has_recording,
        recording_id: row.recording_id,
        notes: row.notes,
        weight_score: row.weight_score,
        create_time: row.create_time,
        update_time: row.update_time,
        order_id: row.order_id,
        startDateTime: row.startDateTime,
        endDateTime: row.endDateTime,
        group_id: row.group_id,
        customer: row.customer_ID ? {
          ID: row.customer_ID,
          customerId: row.customer_Customer_Number,
          name: row.customer_name,
          gender: row.customer_gender,
          birthday: row.customer_birthday,
          status: row.customer_status,
          email: row.customer_email,
          address: row.customer_address,
          occupation: row.customer_occupation,
          marital_status: row.customer_marital_status,
          insurance_type: row.customer_insurance_type,
          blood_type: row.customer_blood_type,
          emergency_contact: row.customer_emergency_contact,
          emergency_phone: row.customer_emergency_phone,
          phone: row.customer_phone
        } : null
      };
      
      return task;
    });
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewRepository.find({
      where: {
        scheduled_time: Between(startDate, endDate),
      },
      order: {
        scheduled_time: "ASC",
        priority: "DESC", // 优先级高的排前面
      },
    });
  }

  async findByStaffId(staffId: number): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewRepository.find({
      where: { staff_id: staffId },
      order: {
        scheduled_time: "ASC",
        priority: "DESC",
      },
    });
  }

  async findByDictId(dictId: number): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewRepository.find({
      where: { dict_id: dictId },
      order: { scheduled_time: "ASC" },
    });
  }

  async findByStatus(status: string): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewRepository.find({
      where: { status },
      order: { scheduled_time: "ASC" },
    });
  }

  async findByCustomerId(customerId: number): Promise<FollowupTaskNew[]> {
    return this.followupTaskNewRepository.find({
      where: { customer_id: customerId },
      order: { scheduled_time: "DESC" }, // 最新的排在前面
    });
  }

  async findOne(id: number): Promise<FollowupTaskNew> {
    const task = await this.followupTaskNewRepository.findOne({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException(`随访任务ID ${id} 不存在`);
    }

    return task;
  }

  async update(
    id: number,
    updateFollowupTaskNewDto: UpdateFollowupTaskNewDto
  ): Promise<FollowupTaskNew> {
    const task = await this.findOne(id);

    Object.assign(task, {
      ...updateFollowupTaskNewDto,
      update_time: new Date(),
    });

    return this.followupTaskNewRepository.save(task);
  }

  async updateStatus(id: number, status: string): Promise<FollowupTaskNew> {
    const task = await this.findOne(id);

    task.status = status;
    task.update_time = new Date();

    if (status === "completed") {
      task.completed_time = new Date();
    }

    return this.followupTaskNewRepository.save(task);
  }

  async remove(id: number): Promise<void> {
    const result = await this.followupTaskNewRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`随访任务ID ${id} 不存在`);
    }
  }

  // 获取任务统计信息
  async getTasksStatistics(staffId?: number): Promise<any> {
    const queryBuilder =
      this.followupTaskNewRepository.createQueryBuilder("task");

    if (staffId) {
      queryBuilder.where("task.staff_id = :staffId", { staffId });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const totalToday = await queryBuilder
      .clone()
      .andWhere(
        "task.scheduled_time >= :start AND task.scheduled_time < :end",
        {
          start: today,
          end: tomorrow,
        }
      )
      .getCount();

    const completedToday = await queryBuilder
      .clone()
      .andWhere(
        "task.scheduled_time >= :start AND task.scheduled_time < :end",
        {
          start: today,
          end: tomorrow,
        }
      )
      .andWhere("task.status = :status", { status: "completed" })
      .getCount();

    const totalWeight = await queryBuilder
      .clone()
      .andWhere(
        "task.scheduled_time >= :start AND task.scheduled_time < :end",
        {
          start: today,
          end: tomorrow,
        }
      )
      .andWhere("task.status = :status", { status: "completed" })
      .select("SUM(task.weight_score)", "totalWeight")
      .getRawOne();

    return {
      totalTasks: totalToday,
      completedTasks: completedToday,
      completionRate: totalToday > 0 ? (completedToday / totalToday) * 100 : 0,
      workloadScore: totalWeight?.totalWeight || 0,
    };
  }

  // 获取任务字典统计信息
  async getDictStatistics(): Promise<any[]> {
    const queryBuilder = this.followupTaskNewRepository.createQueryBuilder("task");
    
    // 按dict_id分组统计
    const statistics = await queryBuilder
      .select([
        "task.dict_id as dictId",
        "COUNT(*) as totalCount",
        "SUM(CASE WHEN task.status = 'completed' THEN 1 ELSE 0 END) as completedCount"
      ])
      .groupBy("task.dict_id")
      .getRawMany();

    return statistics.map(stat => ({
      dictId: stat.dictId,
      totalCount: parseInt(stat.totalCount),
      completedCount: parseInt(stat.completedCount)
    }));
  }
}
