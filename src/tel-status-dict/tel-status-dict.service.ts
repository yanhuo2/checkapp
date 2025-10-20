import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TelStatusDict } from './entities/tel-status-dict.entity';

/**
 * 通话状态字典服务
 * 提供通话结束状态的查询和翻译功能
 */
@Injectable()
export class TelStatusDictService {
  constructor(
    @InjectRepository(TelStatusDict)
    private readonly telStatusDictRepository: Repository<TelStatusDict>,
  ) {}

  /**
   * 根据状态码获取状态字典条目
   * @param endStatus - 结束状态代码
   * @returns 状态字典条目或null
   */
  async findByEndStatus(endStatus: number): Promise<TelStatusDict | null> {
    return await this.telStatusDictRepository.findOne({
      where: { end_status: endStatus },
    });
  }

  /**
   * 获取状态的中文描述
   * @param endStatus - 结束状态代码
   * @returns 中文描述，如果未找到则返回null
   */
  async getChineseDescription(endStatus: number): Promise<string | null> {
    const statusDict = await this.findByEndStatus(endStatus);
    return statusDict ? statusDict.end_status_string_zh : null;
  }

  /**
   * 获取所有状态字典
   * @returns 所有状态字典条目
   */
  async findAll(): Promise<TelStatusDict[]> {
    return await this.telStatusDictRepository.find();
  }

  /**
   * 批量获取状态字典
   * @param endStatuses - 状态码数组
   * @returns 状态字典映射 Map<endStatus, TelStatusDict>
   */
  async findByEndStatuses(
    endStatuses: number[],
  ): Promise<Map<number, TelStatusDict>> {
    const statusDicts = await this.telStatusDictRepository.find({
      where: endStatuses.map((status) => ({ end_status: status })),
    });

    const statusMap = new Map<number, TelStatusDict>();
    statusDicts.forEach((dict) => {
      statusMap.set(dict.end_status, dict);
    });

    return statusMap;
  }
}

