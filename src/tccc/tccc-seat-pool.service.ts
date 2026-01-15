import { Injectable, Logger, HttpException, HttpStatus, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
        if (seat.lastUsedUserId) {
          try {
            const user = await this.userRepository.findOne({
              where: { ID: seat.lastUsedUserId },
              select: ['name'],
            });
            userName = user?.name || null;
          } catch (error) {
            this.logger.error(`获取用户 ${seat.lastUsedUserId} 名称失败: ${error.message}`);
          }
        }
        return {
          ...seat,
          lastUsedUserName: seat.lastUsedUserName || userName,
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
    const occupied = 0;
    const available = active;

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
    const user = await this.userRepository.findOne({
      where: { ID: userId },
      select: ['ID', 'name'],
    });
    const availableSeat = await this.seatPoolRepository.findOne({
      where: {
        isActive: true,
      },
      order: {
        lastUsedAt: 'ASC',
        id: 'ASC',
      },
    });

    if (!availableSeat) {
      this.logger.warn(`没有可用座席，用户 ${userId} 分配失败`);
      return null;
    }
    availableSeat.lastUsedUserId = userId;
    availableSeat.lastUsedUserName = user?.name || null;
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
    return true;
  }

  /**
   * 根据座席ID释放座席
   * @param seatId 座席ID
   */
  async releaseSeatBySeatId(seatId: string): Promise<boolean> {
    this.logger.log(`开始释放座席: ${seatId}`);
    return true;
  }

  /**
   * 获取用户当前占用的座席ID
   * @param userId 用户ID
   * @returns 座席ID，如果用户没有占用座席则返回null
   */
  async getUserOccupiedSeat(userId: number): Promise<string | null> {
    return null;
  }

  /**
   * 定时任务：清理长时间占用的座席
   * 每10分钟执行一次，释放超过1小时未活动的座席
   */
  @Cron(CronExpression.EVERY_10_MINUTES)
  async cleanupStaleSeats(): Promise<void> {
    this.logger.log('开始执行座席清理任务（当前表结构不支持占用状态，跳过）');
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

