import { Injectable, Logger, HttpException, HttpStatus } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { TcccSeatPool } from "./entities/tccc-seat-pool.entity";
import { User } from "../user/entities/user.entity";
import { UserService } from "src/user/user.service";

/**
 * TCCC座席池管理服务
 * 简化版本，只保留CRUD操作和座席选择功能
 */
@Injectable()
export class TcccSeatPoolService {
  private readonly logger = new Logger(TcccSeatPoolService.name);

  constructor(
    @InjectRepository(TcccSeatPool)
    private readonly seatPoolRepository: Repository<TcccSeatPool>,
    private readonly userService: UserService
  ) {}

  /**
   * 获取所有座席
   */
  async findAll(): Promise<TcccSeatPool[]> {
    return await this.seatPoolRepository.find({
      order: {
        seatId: "ASC",
      },
    });
  }

  /**
   * 根据ID获取座席
   */
  async findOne(id: number): Promise<TcccSeatPool> {
    const seat = await this.seatPoolRepository.findOne({
      where: { id },
    });

    if (!seat) {
      throw new HttpException("座席不存在", HttpStatus.NOT_FOUND);
    }

    return seat;
  }

  /**
   * 根据座席ID(seatId)获取座席
   */
  async findBySeatId(seatId: string): Promise<TcccSeatPool | null> {
    return await this.seatPoolRepository.findOne({
      where: { seatId },
    });
  }

  /**
   * 创建新座席
   */
  async create(
    seatId: string,
    seatName?: string,
    notes?: string,
    serviceSource?: string
  ): Promise<TcccSeatPool> {
    // 检查座席ID是否已存在
    const existing = await this.seatPoolRepository.findOne({
      where: { seatId },
    });

    if (existing) {
      throw new HttpException("该座席ID已存在", HttpStatus.BAD_REQUEST);
    }

    const seat = this.seatPoolRepository.create({
      seatId,
      seatName: seatName || seatId,
      notes,
      serviceSource: serviceSource || 'normal',
      isActive: true,
    });

    await this.seatPoolRepository.save(seat);
    this.logger.log(`创建新座席: ${seatId}, 服务来源: ${serviceSource || 'normal'}`);

    return seat;
  }

  /**
   * 更新座席信息
   */
  async update(
    id: number,
    updateData: Partial<Pick<TcccSeatPool, "seatName" | "isActive" | "notes" | "serviceSource">>
  ): Promise<TcccSeatPool> {
    const seat = await this.findOne(id);

    Object.assign(seat, updateData);
    await this.seatPoolRepository.save(seat);

    this.logger.log(`更新座席 ID: ${id}, 座席ID: ${seat.seatId}, 服务来源: ${seat.serviceSource}`);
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
   * 获取座席统计
   */
  async getStatistics(): Promise<{
    total: number;
    active: number;
  }> {
    const total = await this.seatPoolRepository.count();
    const active = await this.seatPoolRepository.count({
      where: { isActive: true },
    });

    return {
      total,
      active,
    };
  }

  /**
   * 获取可选择的座席列表（用于健管师选择座席）
   */
  async getSelectableSeats(): Promise<any[]> {
    const seats = await this.seatPoolRepository.find({
      where: { isActive: true },
      order: { seatId: "ASC" },
    });

    return seats.map((seat) => ({
      id: seat.id,
      seatId: seat.seatId,
      seatName: seat.seatName,
      serviceSource: seat.serviceSource,
      lastUsedByUserName: seat.lastUsedUserName || null,
      lastUsedAt: seat.lastUsedAt,
    }));
  }

  /**
   * 用户手动选择座席（健管师选择座席功能）
   * 注意：座席选择状态基于session，不再更新用户表的tcccUserId字段
   */
  async selectSeat(userId: number, seatId: string): Promise<boolean> {
    this.logger.log(`用户 ${userId} 选择座席: ${seatId}`);

    const user = await this.userService.findOne(userId);

    if (!user) {
      throw new HttpException("用户不存在", HttpStatus.NOT_FOUND);
    }

    const targetSeat = await this.seatPoolRepository.findOne({
      where: {
        seatId,
        isActive: true,
      },
    });

    if (!targetSeat) {
      throw new HttpException("座席不存在或未启用", HttpStatus.NOT_FOUND);
    }

    // 座席选择状态由session管理，每次登录都是新状态
    targetSeat.lastUsedUserId = userId;
    targetSeat.lastUsedUserName = user.name;
    targetSeat.lastUsedAt = new Date();

    await this.seatPoolRepository.save(targetSeat);

    await this.userService.updateTcccUserIdByUserId(userId, seatId);

    this.logger.log(`用户 ${userId} 成功选择座席: ${seatId}`);
    return true;
  }

  async getSeatById(seatId: string) {
    return this.seatPoolRepository.findOne({
      where: {
        seatId,
        isActive: true,
      },
    });
  }

  /**
   * 更新座席最后使用时间
   * 在拨打电话时调用，更新座席的最后使用时间
   * @param userId 用户ID
   * @param seatId 座席ID（从session获取）
   */
  async updateSeatLastUsedTime(
    userId: number,
    seatId: string
  ): Promise<boolean> {
    this.logger.log(`更新用户 ${userId} 座席 ${seatId} 最后使用时间`);

    const user = await this.userService.findOne(userId);

    if (!user) {
      this.logger.warn(`用户 ${userId} 不存在`);
      return false;
    }

    const targetSeat = await this.seatPoolRepository.findOne({
      where: {
        seatId,
        isActive: true,
      },
    });

    if (!targetSeat) {
      this.logger.warn(`座席 ${seatId} 不存在或未启用`);
      return false;
    }

    // 更新最后使用时间和用户信息
    targetSeat.lastUsedUserId = userId;
    targetSeat.lastUsedUserName = user.name;
    targetSeat.lastUsedAt = new Date();

    await this.seatPoolRepository.save(targetSeat);

    this.logger.log(`成功更新座席 ${seatId} 最后使用时间`);
    return true;
  }
}
