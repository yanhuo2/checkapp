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
    private FollowupTaskRepository: Repository<FollowupTask>
  ) {}

  async create(
    createFollowupTaskDto: CreateFollowupTaskDto
  ): Promise<FollowupTask> {
    const task = this.FollowupTaskRepository.create({
      ...createFollowupTaskDto,
      create_time: new Date(),
      update_time: new Date(),
    });
    return this.FollowupTaskRepository.save(task);
  }

  async findAll(): Promise<FollowupTask[]> {
    return this.FollowupTaskRepository.find();
  }

  async findAllWithCustomer(): Promise<any[]> {
    // 使用原生SQL进行连表查询，包含随访记录信息
    const query = `
      SELECT 
        t.*,
        u.Name as staff_name,
        d.name as followup_type_name,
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
        fr.create_time as last_call_time,
        fr.call_duration,
        fr.contact_result,
        fr.customer_cooperation
        FROM Followup_Task t
        LEFT JOIN User u ON t.staff_id = u.ID
        LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
        LEFT JOIN Customer c ON t.customer_id = c.ID
        LEFT JOIN Customer_Phone cp ON c.ID = cp.Customer_ID
        LEFT JOIN Followup_Record fr ON t.id = fr.task_id 
          AND fr.create_time = (
            SELECT MAX(create_time) 
            FROM Followup_Record fr2 
            WHERE fr2.task_id = t.id
          )
        ORDER BY t.startDateTime DESC, t.priority DESC
    `;

    const results = await this.FollowupTaskRepository.query(query);

    // 转换结果格式
    return results.map((row) => {
      const task = {
        id: row.id,
        dict_id: row.dict_id,
        customer_id: row.customer_id,
        staff_id: row.staff_id,
        staff_name: row.staff_name,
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
        followup_type_name: row.followup_type_name,
        // 随访记录相关字段
        last_call_time: row.last_call_time,
        latest_call_duration: row.call_duration,
        latest_contact_result: row.contact_result,
        latest_customer_cooperation: row.customer_cooperation,
        customer: row.customer_ID
          ? {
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
              phone: row.customer_phone,
            }
          : null,
      };

      return task;
    });
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date
  ): Promise<FollowupTask[]> {
    return this.FollowupTaskRepository.find({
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
    return this.FollowupTaskRepository.find({
      where: { staff_id: staffId },
      order: {
        startDateTime: "ASC",
        priority: "DESC",
      },
    });
  }

  async findByDictId(dictId: number): Promise<FollowupTask[]> {
    return this.FollowupTaskRepository.find({
      where: { dict_id: dictId },
      order: { startDateTime: "ASC" },
    });
  }

  async findByStatus(status: string): Promise<FollowupTask[]> {
    return this.FollowupTaskRepository.find({
      where: { status },
      order: { startDateTime: "ASC" },
    });
  }

  async findByCustomerId(customerId: number): Promise<any[]> {
    // 使用原生SQL进行连表查询，获取负责人员姓名和随访任务类型名称
    const query = `
      SELECT 
        t.*,
        u.Name as staff_name,
        d.name as followup_type_name
      FROM Followup_Task t
      LEFT JOIN User u ON t.staff_id = u.ID
      LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
      WHERE t.customer_id = ?
      ORDER BY t.startDateTime DESC
    `;

    const results = await this.FollowupTaskRepository.query(query, [customerId]);

    // 转换结果格式
    return results.map((row) => ({
      id: row.id,
      dict_id: row.dict_id,
      customer_id: row.customer_id,
      staff_id: row.staff_id,
      staff_name: row.staff_name,
      status: row.status,
      priority: row.priority,
      contact_method: row.contact_method,
      notes: row.notes,
      weight_score: row.weight_score,
      order_id: row.order_id,
      create_time: row.create_time,
      update_time: row.update_time,
      startDateTime: row.startDateTime,
      endDateTime: row.endDateTime,
      group_id: row.group_id,
      followup_type_name: row.followup_type_name,
    }));
  }

  async findOne(id: number): Promise<any> {
    // 使用原生SQL进行连表查询，获取负责人员姓名和随访任务类型名称
    const query = `
      SELECT 
        t.*,
        u.Name as staff_name,
        d.name as followup_type_name
      FROM Followup_Task t
      LEFT JOIN User u ON t.staff_id = u.ID
      LEFT JOIN Followup_Task_Dict d ON t.dict_id = d.id
      WHERE t.id = ?
    `;

    const results = await this.FollowupTaskRepository.query(query, [id]);

    if (!results || results.length === 0) {
      throw new NotFoundException(`随访任务ID ${id} 不存在`);
    }

    const row = results[0];
    return {
      id: row.id,
      dict_id: row.dict_id,
      customer_id: row.customer_id,
      staff_id: row.staff_id,
      staff_name: row.staff_name,
      status: row.status,
      priority: row.priority,
      contact_method: row.contact_method,
      notes: row.notes,
      weight_score: row.weight_score,
      order_id: row.order_id,
      create_time: row.create_time,
      update_time: row.update_time,
      startDateTime: row.startDateTime,
      endDateTime: row.endDateTime,
      group_id: row.group_id,
      followup_type_name: row.followup_type_name,
    };
  }

  async update(
    id: number,
    updateFollowupTaskDto: UpdateFollowupTaskDto
  ): Promise<FollowupTask> {
    const task = await this.findOne(id);

    // 验证时间字段
    if (updateFollowupTaskDto.startDateTime !== undefined && !updateFollowupTaskDto.startDateTime) {
      throw new Error('任务起始时间不能为空');
    }
    
    if (updateFollowupTaskDto.endDateTime !== undefined && !updateFollowupTaskDto.endDateTime) {
      throw new Error('任务截止时间不能为空');
    }
    
    // 如果同时更新了开始时间和结束时间，验证时间逻辑关系
    if (updateFollowupTaskDto.startDateTime && updateFollowupTaskDto.endDateTime) {
      const startTime = new Date(updateFollowupTaskDto.startDateTime);
      const endTime = new Date(updateFollowupTaskDto.endDateTime);
      
      if (endTime <= startTime) {
        throw new Error('任务截止时间必须晚于起始时间');
      }
    }
    
    // 如果只更新了其中一个时间，需要与现有时间进行比较
    if (updateFollowupTaskDto.startDateTime && !updateFollowupTaskDto.endDateTime && task.endDateTime) {
      const startTime = new Date(updateFollowupTaskDto.startDateTime);
      const existingEndTime = new Date(task.endDateTime);
      
      if (existingEndTime <= startTime) {
        throw new Error('任务起始时间不能晚于已设置的截止时间');
      }
    }
    
    if (updateFollowupTaskDto.endDateTime && !updateFollowupTaskDto.startDateTime && task.startDateTime) {
      const endTime = new Date(updateFollowupTaskDto.endDateTime);
      const existingStartTime = new Date(task.startDateTime);
      
      if (endTime <= existingStartTime) {
        throw new Error('任务截止时间必须晚于已设置的起始时间');
      }
    }

    Object.assign(task, {
      ...updateFollowupTaskDto,
      update_time: new Date(),
    });

    return this.FollowupTaskRepository.save(task);
  }

  async updateStatus(id: number, status: string): Promise<FollowupTask> {
    const task = await this.findOne(id);

    task.status = status;
    task.update_time = new Date();

    return this.FollowupTaskRepository.save(task);
  }

  async remove(id: number): Promise<void> {
    const result = await this.FollowupTaskRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`随访任务ID ${id} 不存在`);
    }
  }

  // 获取任务统计信息
  async getTasksStatistics(staffId?: number): Promise<any> {
    const queryBuilder = this.FollowupTaskRepository.createQueryBuilder("task");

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
    const queryBuilder = this.FollowupTaskRepository.createQueryBuilder("task");

    // 按dict_id分组统计
    const statistics = await queryBuilder
      .select([
        "task.dict_id as dictId",
        "COUNT(*) as totalCount",
        "SUM(CASE WHEN task.status = 'completed' THEN 1 ELSE 0 END) as completedCount",
      ])
      .groupBy("task.dict_id")
      .getRawMany();

    return statistics.map((stat) => ({
      dictId: stat.dictId,
      totalCount: parseInt(stat.totalCount),
      completedCount: parseInt(stat.completedCount),
    }));
  }
}
