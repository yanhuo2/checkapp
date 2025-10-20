import { Injectable, Logger, HttpException, HttpStatus, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { TcccSeatPool } from './entities/tccc-seat-pool.entity';
import { User } from '../user/entities/user.entity';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TcccService } from './tccc.service';

/**
 * TCCC座席池管理服务
 * 实现座席ID的自动分配和释放
 */
@Injectable()
export class TcccSeatPoolService {
  private readonly logger = new Logger(TcccSeatPoolService.name);

  constructor(
    @InjectRepository(TcccSeatPool)
    private readonly seatPoolRepository: Repository<TcccSeatPool>,
    @Inject(forwardRef(() => TcccService))
    private readonly tcccService: TcccService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  /**
   * 获取所有座席（包含占用用户名称）
   */
  async findAll(): Promise<any[]> {
    const seats = await this.seatPoolRepository.find({
      order: {
        seatId: 'ASC',
      },
    });

    // 为每个座席添加用户名称信息
    const seatsWithUserNames = await Promise.all(
      seats.map(async (seat) => {
        let userName = null;
        if (seat.occupiedByUserId) {
          try {
            const user = await this.userRepository.findOne({
              where: { ID: seat.occupiedByUserId },
              select: ['name'],
            });
            userName = user?.name || null;
          } catch (error) {
            this.logger.error(`获取用户 ${seat.occupiedByUserId} 名称失败: ${error.message}`);
          }
        }
        return {
          ...seat,
          occupiedByUserName: userName,
        };
      })
    );

    return seatsWithUserNames;
  }

  /**
   * 根据ID获取座席
   */
  async findOne(id: number): Promise<TcccSeatPool> {
    const seat = await this.seatPoolRepository.findOne({
      where: { id },
    });
    
    if (!seat) {
      throw new HttpException('座席不存在', HttpStatus.NOT_FOUND);
    }
    
    return seat;
  }

  /**
   * 创建新座席
   */
  async create(seatId: string, seatName?: string, notes?: string): Promise<TcccSeatPool> {
    // 检查座席ID是否已存在
    const existing = await this.seatPoolRepository.findOne({
      where: { seatId },
    });

    if (existing) {
      throw new HttpException('该座席ID已存在', HttpStatus.BAD_REQUEST);
    }

    const seat = this.seatPoolRepository.create({
      seatId,
      seatName: seatName || seatId,
      notes,
      isActive: true,
      isOccupied: false,
    });

    await this.seatPoolRepository.save(seat);
    this.logger.log(`创建新座席: ${seatId}`);
    
    return seat;
  }

  /**
   * 更新座席信息
   */
  async update(
    id: number,
    updateData: Partial<Pick<TcccSeatPool, 'seatName' | 'isActive' | 'notes'>>,
  ): Promise<TcccSeatPool> {
    const seat = await this.findOne(id);

    Object.assign(seat, updateData);
    await this.seatPoolRepository.save(seat);
    
    this.logger.log(`更新座席 ID: ${id}, 座席ID: ${seat.seatId}`);
    return seat;
  }

  /**
   * 删除座席
   */
  async remove(id: number): Promise<void> {
    const seat = await this.findOne(id);

    if (seat.isOccupied) {
      throw new HttpException('该座席正在使用中，无法删除', HttpStatus.BAD_REQUEST);
    }

    await this.seatPoolRepository.delete({ id });
    this.logger.log(`删除座席 ID: ${id}, 座席ID: ${seat.seatId}`);
  }

  /**
   * 获取可用座席统计
   */
  async getStatistics(): Promise<{
    total: number;
    active: number;
    occupied: number;
    available: number;
  }> {
    const total = await this.seatPoolRepository.count();
    const active = await this.seatPoolRepository.count({
      where: { isActive: true },
    });
    const occupied = await this.seatPoolRepository.count({
      where: { isActive: true, isOccupied: true },
    });
    const available = active - occupied;

    return {
      total,
      active,
      occupied,
      available,
    };
  }

  /**
   * 为用户分配座席
   * @param userId 用户ID
   * @returns 分配的座席ID，如果没有可用座席则返回null
   */
  async allocateSeat(userId: number): Promise<string | null> {
    this.logger.log(`开始为用户 ${userId} 分配座席`);

    // 检查该用户是否已经占用了座席
    const existingSeat = await this.seatPoolRepository.findOne({
      where: {
        occupiedByUserId: userId,
        isOccupied: true,
      },
    });

    if (existingSeat) {
      this.logger.log(`用户 ${userId} 已占用座席: ${existingSeat.seatId}`);
      return existingSeat.seatId;
    }

    // 查找第一个可用的座席（启用且未被占用）
    const availableSeat = await this.seatPoolRepository.findOne({
      where: {
        isActive: true,
        isOccupied: false,
      },
      order: {
        usageCount: 'ASC', // 优先分配使用次数少的座席，实现负载均衡
        lastUsedAt: 'ASC', // 然后按最后使用时间排序
      },
    });

    if (!availableSeat) {
      this.logger.warn(`没有可用座席，用户 ${userId} 分配失败`);
      return null;
    }

    // 标记座席为已占用
    availableSeat.isOccupied = true;
    availableSeat.occupiedByUserId = userId;
    availableSeat.occupiedAt = new Date();
    availableSeat.usageCount += 1;
    availableSeat.lastUsedAt = new Date();

    await this.seatPoolRepository.save(availableSeat);
    
    this.logger.log(`成功为用户 ${userId} 分配座席: ${availableSeat.seatId}`);
    return availableSeat.seatId;
  }

  /**
   * 释放用户占用的座席
   * @param userId 用户ID
   */
  async releaseSeat(userId: number): Promise<boolean> {
    this.logger.log(`开始释放用户 ${userId} 占用的座席`);

    const occupiedSeat = await this.seatPoolRepository.findOne({
      where: {
        occupiedByUserId: userId,
        isOccupied: true,
      },
    });

    if (!occupiedSeat) {
      this.logger.warn(`用户 ${userId} 没有占用任何座席`);
      return false;
    }

    // 先调用TCCC API让座席下线
    try {
      await this.tcccService.stopStaffStatus(occupiedSeat.seatId);
      this.logger.log(`已调用TCCC API让座席 ${occupiedSeat.seatId} 下线`);
    } catch (error) {
      this.logger.error(`调用TCCC API下线座席失败: ${error.message}`);
      // 继续执行释放流程，不因API调用失败而中断
    }

    // 释放座席
    occupiedSeat.isOccupied = false;
    occupiedSeat.occupiedByUserId = null;
    occupiedSeat.releasedAt = new Date();

    await this.seatPoolRepository.save(occupiedSeat);
    
    this.logger.log(`成功释放用户 ${userId} 占用的座席: ${occupiedSeat.seatId}`);
    return true;
  }

  /**
   * 根据座席ID释放座席
   * @param seatId 座席ID
   */
  async releaseSeatBySeatId(seatId: string): Promise<boolean> {
    this.logger.log(`开始释放座席: ${seatId}`);

    const seat = await this.seatPoolRepository.findOne({
      where: {
        seatId,
        isOccupied: true,
      },
    });

    if (!seat) {
      this.logger.warn(`座席 ${seatId} 未被占用或不存在`);
      return false;
    }

    const userId = seat.occupiedByUserId;

    // 先调用TCCC API让座席下线
    try {
      await this.tcccService.stopStaffStatus(seatId);
      this.logger.log(`已调用TCCC API让座席 ${seatId} 下线`);
    } catch (error) {
      this.logger.error(`调用TCCC API下线座席失败: ${error.message}`);
      // 继续执行释放流程，不因API调用失败而中断
    }

    seat.isOccupied = false;
    seat.occupiedByUserId = null;
    seat.releasedAt = new Date();

    await this.seatPoolRepository.save(seat);
    
    this.logger.log(`成功释放座席 ${seatId}，之前由用户 ${userId} 占用`);
    return true;
  }

  /**
   * 获取用户当前占用的座席ID
   * @param userId 用户ID
   * @returns 座席ID，如果用户没有占用座席则返回null
   */
  async getUserOccupiedSeat(userId: number): Promise<string | null> {
    const seat = await this.seatPoolRepository.findOne({
      where: {
        occupiedByUserId: userId,
        isOccupied: true,
      },
    });

    return seat?.seatId || null;
  }

  /**
   * 定时任务：清理长时间占用的座席
   * 每10分钟执行一次，释放超过1小时未活动的座席
   */
  @Cron(CronExpression.EVERY_10_MINUTES)
  async cleanupStaleSeats(): Promise<void> {
    this.logger.log('开始执行座席清理任务');

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const staleSeats = await this.seatPoolRepository.find({
      where: {
        isOccupied: true,
        occupiedAt: IsNull(),
      },
    });

    // 查找占用时间超过1小时的座席
    const longOccupiedSeats = await this.seatPoolRepository
      .createQueryBuilder('seat')
      .where('seat.is_occupied = :occupied', { occupied: true })
      .andWhere('seat.occupied_at < :oneHourAgo', { oneHourAgo })
      .getMany();

    const seatsToClean = [...staleSeats, ...longOccupiedSeats];

    if (seatsToClean.length === 0) {
      this.logger.log('没有需要清理的座席');
      return;
    }

    for (const seat of seatsToClean) {
      seat.isOccupied = false;
      const userId = seat.occupiedByUserId;
      seat.occupiedByUserId = null;
      seat.releasedAt = new Date();
      
      await this.seatPoolRepository.save(seat);
      this.logger.log(`自动清理座席: ${seat.seatId}，之前由用户 ${userId} 占用`);
    }

    this.logger.log(`座席清理任务完成，共清理 ${seatsToClean.length} 个座席`);
  }

  /**
   * 获取座席使用历史（最近占用情况）
   */
  async getSeatHistory(seatId: string): Promise<TcccSeatPool> {
    const seat = await this.seatPoolRepository.findOne({
      where: { seatId },
    });

    if (!seat) {
      throw new HttpException('座席不存在', HttpStatus.NOT_FOUND);
    }

    return seat;
  }
}

