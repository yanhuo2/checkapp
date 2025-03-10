import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Customer } from '../customer/entities/customer.entity';
import { Order } from '../order/entities/order.entity';
import { Advice } from '../advice/entities/advice.entity';
import { CheckinRecord } from '../checkin-record/entities/checkin-record.entity';

@Injectable()
export class StatisticsService {
  constructor(
    private dataSource: DataSource,
  ) {}

  // 获取总参与管理数
  async getTotalUsers(managementType?: string): Promise<number> {
    const queryBuilder = this.dataSource
      .createQueryBuilder()
      .select('COUNT(DISTINCT c.customer_id)', 'total')
      .from(Customer, 'c')
      .innerJoin(Order, 'o', 'c.customer_id = o.UserID')
      .innerJoin(Advice, 'a', 'o.OrderID = a.OrderID')
      .where('a.Advice_User_ID IS NOT NULL');

    if (managementType && managementType !== 'all') {
      queryBuilder.andWhere('a.Advice_Module_ID = :managementType', { managementType });
    }

    const result = await queryBuilder.getRawOne();
    return result ? parseInt(result.total, 10) : 0;
  }

  // 获取周期内活跃人数
  async getActiveUsers(managementType?: string, startDate?: string, endDate?: string): Promise<number> {
    if (!startDate || !endDate) {
      return 0;
    }

    // 查询所有用户的首次生成健康建议和计划的时间
    const queryBuilder = this.dataSource
      .createQueryBuilder()
      .select([
        'c.customer_id AS customer_id',
        'c.phone AS phone',
        'MIN(a.datetime) AS first_advice_date',
      ])
      .from(Customer, 'c')
      .innerJoin(Order, 'o', 'c.customer_id = o.UserID')
      .innerJoin(Advice, 'a', 'o.OrderID = a.OrderID')
      .where('a.Advice_User_ID IS NOT NULL')
      .groupBy('c.customer_id, c.phone');

    if (managementType && managementType !== 'all') {
      queryBuilder.andWhere('a.Advice_Module_ID = :managementType', { managementType });
    }

    const users = await queryBuilder.getRawMany();
    if (users.length === 0) {
      return 0;
    }

    // 计算日期范围内的天数
    const start = new Date(startDate);
    const end = new Date(endDate);
    const rangeDays = Math.floor((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)) + 1;

    // 查询每个用户在日期范围内的打卡记录
    const activeUsers = [];
    for (const user of users) {
      const userFirstAdviceDate = new Date(user.first_advice_date);

      // 计算用户的存活天数
      let survivalDays;
      if (userFirstAdviceDate < start) {
        // 用户建档时间早于选择时间范围初始日期
        survivalDays = rangeDays;
      } else if (userFirstAdviceDate <= end) {
        // 用户建档时间在选择时间范围内
        survivalDays = Math.floor((end.getTime() - userFirstAdviceDate.getTime()) / (24 * 60 * 60 * 1000)) + 1;
      } else {
        // 用户建档时间晚于选择时间范围
        continue;
      }

      // 查询用户在日期范围内的打卡天数
      const checkinDaysQuery = this.dataSource
        .createQueryBuilder()
        .select('COUNT(DISTINCT DATE(cr.Completion_Time))', 'checkin_days')
        .from(CheckinRecord, 'cr')
        .where('cr.phone = :phone', { phone: user.phone })
        .andWhere('cr.Completion_Time BETWEEN :startDate AND :endDate', { startDate, endDate });

      const checkinDaysResult = await checkinDaysQuery.getRawOne();
      const checkinDays = checkinDaysResult ? parseInt(checkinDaysResult.checkin_days, 10) : 0;

      // 计算打卡率
      const checkinRate = survivalDays > 0 ? checkinDays / survivalDays : 0;

      // 如果打卡率 >= 70%，则计为活跃用户
      if (checkinRate >= 0.7) {
        activeUsers.push(user.customer_id);
      }
    }

    return activeUsers.length;
  }

  // 获取日活人数
  async getDailyActiveUsers(managementType?: string, endDate?: string): Promise<number> {
    if (!endDate) {
      return 0;
    }

    // 计算前一天的日期
    const date = new Date(endDate);
    date.setDate(date.getDate() - 1);
    const previousDay = date.toISOString().split('T')[0];

    // 查询前一天有打卡记录的用户数量
    const queryBuilder = this.dataSource
      .createQueryBuilder()
      .select('COUNT(DISTINCT cr.phone)', 'daily_active')
      .from(CheckinRecord, 'cr')
      .innerJoin(Customer, 'c', 'cr.phone = c.phone')
      .innerJoin(Order, 'o', 'c.customer_id = o.UserID')
      .innerJoin(Advice, 'a', 'o.OrderID = a.OrderID')
      .where('DATE(cr.Completion_Time) = :previousDay', { previousDay })
      .andWhere('a.Advice_User_ID IS NOT NULL');

    if (managementType && managementType !== 'all') {
      queryBuilder.andWhere('a.Advice_Module_ID = :managementType', { managementType });
    }

    const result = await queryBuilder.getRawOne();
    return result ? parseInt(result.daily_active, 10) : 0;
  }

  // 获取性别分布
  async getGenderDistribution(managementType?: string, startDate?: string, endDate?: string): Promise<any[]> {
    const queryBuilder = this.dataSource
      .createQueryBuilder()
      .select([
        'c.gender AS gender',
        'COUNT(DISTINCT c.customer_id) AS count',
      ])
      .from(Customer, 'c')
      .innerJoin(Order, 'o', 'c.customer_id = o.UserID')
      .innerJoin(Advice, 'a', 'o.OrderID = a.OrderID')
      .where('a.Advice_User_ID IS NOT NULL')
      .groupBy('c.gender');

    if (managementType && managementType !== 'all') {
      queryBuilder.andWhere('a.Advice_Module_ID = :managementType', { managementType });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('a.datetime BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    const rows = await queryBuilder.getRawMany();
    
    // 确保返回结果包含男性和女性
    const genderMap = new Map();
    rows.forEach(row => {
      genderMap.set(row.gender, parseInt(row.count, 10));
    });

    return [
      { gender: 'M', count: genderMap.get('M') || 0 },
      { gender: 'F', count: genderMap.get('F') || 0 },
    ];
  }

  // 获取总参与管理用户详情
  async getTotalUserDetails(managementType?: string): Promise<any[]> {
    const queryBuilder = this.dataSource
      .createQueryBuilder()
      .select([
        'DISTINCT c.name AS name',
        'c.phone AS phone',
        'c.gender AS gender',
        'c.age AS age',
      ])
      .from(Customer, 'c')
      .innerJoin(Order, 'o', 'c.customer_id = o.UserID')
      .innerJoin(Advice, 'a', 'o.OrderID = a.OrderID')
      .where('a.Advice_User_ID IS NOT NULL');

    if (managementType && managementType !== 'all') {
      queryBuilder.andWhere('a.Advice_Module_ID = :managementType', { managementType });
    }

    return await queryBuilder.getRawMany();
  }

  // 获取活跃用户详情
  async getActiveUserDetails(managementType?: string, startDate?: string, endDate?: string): Promise<any[]> {
    if (!startDate || !endDate) {
      return [];
    }

    // 查询所有用户的首次生成健康建议和计划的时间
    const queryBuilder = this.dataSource
      .createQueryBuilder()
      .select([
        'c.customer_id AS customer_id',
        'c.name AS name',
        'c.phone AS phone',
        'c.gender AS gender',
        'c.age AS age',
        'MIN(a.datetime) AS first_advice_date',
      ])
      .from(Customer, 'c')
      .innerJoin(Order, 'o', 'c.customer_id = o.UserID')
      .innerJoin(Advice, 'a', 'o.OrderID = a.OrderID')
      .where('a.Advice_User_ID IS NOT NULL')
      .groupBy('c.customer_id, c.name, c.phone, c.gender, c.age');

    if (managementType && managementType !== 'all') {
      queryBuilder.andWhere('a.Advice_Module_ID = :managementType', { managementType });
    }

    const users = await queryBuilder.getRawMany();
    if (users.length === 0) {
      return [];
    }

    // 计算日期范围内的天数
    const start = new Date(startDate);
    const end = new Date(endDate);
    const rangeDays = Math.floor((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000)) + 1;

    // 查询每个用户在日期范围内的打卡记录
    const activeUsers = [];
    for (const user of users) {
      const userFirstAdviceDate = new Date(user.first_advice_date);

      // 计算用户的存活天数
      let survivalDays;
      if (userFirstAdviceDate < start) {
        // 用户建档时间早于选择时间范围初始日期
        survivalDays = rangeDays;
      } else if (userFirstAdviceDate <= end) {
        // 用户建档时间在选择时间范围内
        survivalDays = Math.floor((end.getTime() - userFirstAdviceDate.getTime()) / (24 * 60 * 60 * 1000)) + 1;
      } else {
        // 用户建档时间晚于选择时间范围
        continue;
      }

      // 查询用户在日期范围内的打卡天数
      const checkinDaysQuery = this.dataSource
        .createQueryBuilder()
        .select('COUNT(DISTINCT DATE(cr.Completion_Time))', 'checkin_days')
        .from(CheckinRecord, 'cr')
        .where('cr.phone = :phone', { phone: user.phone })
        .andWhere('cr.Completion_Time BETWEEN :startDate AND :endDate', { startDate, endDate });

      const checkinDaysResult = await checkinDaysQuery.getRawOne();
      const checkinDays = checkinDaysResult ? parseInt(checkinDaysResult.checkin_days, 10) : 0;

      // 计算打卡率
      const checkinRate = survivalDays > 0 ? checkinDays / survivalDays : 0;

      // 如果打卡率 >= 70%，则计为活跃用户
      if (checkinRate >= 0.7) {
        activeUsers.push({
          name: user.name,
          phone: user.phone,
          gender: user.gender,
          age: user.age,
        });
      }
    }

    return activeUsers;
  }

  // 获取日活用户详情
  async getDailyActiveUserDetails(managementType?: string, endDate?: string): Promise<any[]> {
    if (!endDate) {
      return [];
    }

    // 计算前一天的日期
    const date = new Date(endDate);
    date.setDate(date.getDate() - 1);
    const previousDay = date.toISOString().split('T')[0];

    // 查询前一天有打卡记录的用户详情
    const queryBuilder = this.dataSource
      .createQueryBuilder()
      .select([
        'DISTINCT c.name AS name',
        'c.phone AS phone',
        'c.gender AS gender',
        'c.age AS age',
      ])
      .from(CheckinRecord, 'cr')
      .innerJoin(Customer, 'c', 'cr.phone = c.phone')
      .innerJoin(Order, 'o', 'c.customer_id = o.UserID')
      .innerJoin(Advice, 'a', 'o.OrderID = a.OrderID')
      .where('DATE(cr.Completion_Time) = :previousDay', { previousDay })
      .andWhere('a.Advice_User_ID IS NOT NULL');

    if (managementType && managementType !== 'all') {
      queryBuilder.andWhere('a.Advice_Module_ID = :managementType', { managementType });
    }

    return await queryBuilder.getRawMany();
  }

  // 获取按性别筛选的用户详情
  async getUserDetailsByGender(gender?: string, managementType?: string, startDate?: string, endDate?: string): Promise<any[]> {
    const queryBuilder = this.dataSource
      .createQueryBuilder()
      .select([
        'DISTINCT c.name AS name',
        'c.phone AS phone',
        'c.gender AS gender',
        'c.age AS age',
      ])
      .from(Customer, 'c')
      .innerJoin(Order, 'o', 'c.customer_id = o.UserID')
      .innerJoin(Advice, 'a', 'o.OrderID = a.OrderID')
      .where('c.gender = :gender', { gender })
      .andWhere('a.Advice_User_ID IS NOT NULL');

    if (managementType && managementType !== 'all') {
      queryBuilder.andWhere('a.Advice_Module_ID = :managementType', { managementType });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('a.datetime BETWEEN :startDate AND :endDate', { startDate, endDate });
    }

    return await queryBuilder.getRawMany();
  }
} 