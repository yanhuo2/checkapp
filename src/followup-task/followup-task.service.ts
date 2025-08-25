import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Between, Repository } from "typeorm";
import { CreateFollowupTaskDto } from "./dto/create-followup-task.dto";
import { UpdateFollowupTaskDto } from "./dto/update-followup-task.dto";
import { FollowupTask } from "./entities/followup-task.entity";

@Injectable()
export class FollowupTaskService {
  constructor(
    @InjectRepository(FollowupTask)
    private followupTaskRepository: Repository<FollowupTask>
  ) {}

  async create(
    createFollowupTaskDto: CreateFollowupTaskDto
  ): Promise<FollowupTask> {
    const task = this.followupTaskRepository.create({
      ...createFollowupTaskDto,
      create_time: new Date(),
      update_time: new Date(),
    });
    return this.followupTaskRepository.save(task);
  }

  async findAll(): Promise<FollowupTask[]> {
    return this.followupTaskRepository.find();
  }

  async findAllWithCustomer(): Promise<any[]> {
    // 使用原生SQL进行连表查询，包含任务类型信息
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
        cp.Phone as customer_phone,
        d.name as followup_type_name,
        d.category as followup_category,
        d.code as followup_code
      FROM Followup_Task t
      LEFT JOIN Customer c ON t.customer_id = c.ID
      LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
      LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
      ORDER BY t.startDateTime DESC, t.priority DESC
    `;

    const results = await this.followupTaskRepository.query(query);
    
    // 转换结果格式
    return results.map(row => {
      const task = {
        id: row.id,
        dict_id: row.dict_id,
        customer_id: row.customer_id,
        staff_id: row.staff_id,
        status: row.status,
        priority: row.priority,

        expected_duration: row.expected_duration,
        result: row.result,
        contact_method: row.contact_method,
        title: row.title,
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
  ): Promise<FollowupTask[]> {
    return this.followupTaskRepository.find({
      where: {
        startDateTime: Between(startDate, endDate),
      },
      order: {
        startDateTime: "ASC",
        priority: "DESC", // 优先级高的排前面
      },
    });
  }

  async findByStaffId(staffId: number): Promise<FollowupTask[]> {
    return this.followupTaskRepository.find({
      where: { staff_id: staffId },
      order: {
        startDateTime: "ASC",
        priority: "DESC",
      },
    });
  }

  async findByDictId(dictId: number): Promise<FollowupTask[]> {
    return this.followupTaskRepository.find({
      where: { dict_id: dictId },
      order: { startDateTime: "ASC" },
    });
  }

  async findByStatus(status: string): Promise<FollowupTask[]> {
    return this.followupTaskRepository.find({
      where: { status },
      order: { startDateTime: "ASC" },
    });
  }

  async findByCustomerId(customerId: number): Promise<any[]> {
    // 使用原生SQL进行连表查询，包含员工信息和任务类型信息
    const query = `
      SELECT 
        t.*,
        u.Name as staff_name,
        u.Username as staff_username,
        d.name as followup_type_name,
        d.category as followup_category,
        d.code as followup_code
      FROM Followup_Task t
      LEFT JOIN User u ON t.staff_id = u.ID
      LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
      WHERE t.customer_id = ?
      ORDER BY t.startDateTime DESC
    `;

    return this.followupTaskRepository.query(query, [customerId]);
  }

  async findOne(id: number): Promise<FollowupTask> {
    const task = await this.followupTaskRepository.findOne({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException(`随访任务ID ${id} 不存在`);
    }

    return task;
  }

  async update(
    id: number,
    updateFollowupTaskDto: UpdateFollowupTaskDto
  ): Promise<FollowupTask> {
    const task = await this.findOne(id);

    Object.assign(task, {
      ...updateFollowupTaskDto,
      update_time: new Date(),
    });

    return this.followupTaskRepository.save(task);
  }

  async updateStatus(id: number, status: string): Promise<FollowupTask> {
    const task = await this.findOne(id);

    task.status = status;
    task.update_time = new Date();

    if (status === "completed") {
      // 任务完成时更新结束时间
      if (!task.endDateTime) {
        task.endDateTime = new Date();
      }
    }

    return this.followupTaskRepository.save(task);
  }

  async remove(id: number): Promise<void> {
    const result = await this.followupTaskRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`随访任务ID ${id} 不存在`);
    }
  }

  // 获取任务统计信息
  async getTasksStatistics(staffId?: number): Promise<any> {
    const queryBuilder =
      this.followupTaskRepository.createQueryBuilder("task");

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
        "task.startDateTime >= :start AND task.startDateTime < :end",
        {
          start: today,
          end: tomorrow,
        }
      )
      .getCount();

    const completedToday = await queryBuilder
      .clone()
      .andWhere(
        "task.startDateTime >= :start AND task.startDateTime < :end",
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
        "task.startDateTime >= :start AND task.startDateTime < :end",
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
    const queryBuilder = this.followupTaskRepository.createQueryBuilder("task");
    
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
