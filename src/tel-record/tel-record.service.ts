import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between, Like, In } from "typeorm";
import { TelRecord } from "./entities/tel-record.entity";
import { CreateTelRecordDto } from "./dto/create-tel-record.dto";
import { UpdateTelRecordDto } from "./dto/update-tel-record.dto";
import { QueryTelRecordDto } from "./dto/query-tel-record.dto";
import { TelRecordVo } from "./vo/tel-record.vo";
import { TelStatusDictService } from "../tel-status-dict/tel-status-dict.service";

@Injectable()
export class TelRecordService {
  constructor(
    @InjectRepository(TelRecord)
    private telRecordRepository: Repository<TelRecord>,
    private telStatusDictService: TelStatusDictService
  ) {}

  async create(createTelRecordDto: CreateTelRecordDto): Promise<TelRecordVo> {
    const telRecord = this.telRecordRepository.create(createTelRecordDto);
    const savedRecord = await this.telRecordRepository.save(telRecord);
    return new TelRecordVo(savedRecord);
  }

  async findAll(
    query: QueryTelRecordDto
  ): Promise<{ total: number; records: TelRecordVo[] }> {
    const where: any = {};

    if (query.request_id) {
      where.request_id = query.request_id;
    }
    if (query.session_id) {
      where.session_id = query.session_id;
    }
    if (query.record_id) {
      where.record_id = query.record_id;
    }
    if (query.caller) {
      where.caller = Like(`%${query.caller}%`);
    }
    if (query.callee) {
      where.callee = Like(`%${query.callee}%`);
    }
    if (query.direction !== undefined) {
      where.direction = query.direction;
    }
    if (query.call_type !== undefined) {
      where.call_type = query.call_type;
    }
    if (query.start_time && query.end_time) {
      where.time = Between(query.start_time, query.end_time);
    }

    const [records, total] = await this.telRecordRepository.findAndCount({
      where,
      skip: (query.page - 1) * query.page_size,
      take: query.page_size,
      order: {
        time: "DESC",
      },
    });

    return {
      total,
      records: records.map((record) => new TelRecordVo(record)),
    };
  }

  async findOne(id: number): Promise<TelRecordVo> {
    const record = await this.telRecordRepository.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException(`通话记录 ID ${id} 不存在`);
    }
    return new TelRecordVo(record);
  }

  async update(
    id: number,
    updateTelRecordDto: UpdateTelRecordDto
  ): Promise<TelRecordVo> {
    const record = await this.telRecordRepository.findOne({ where: { id } });
    if (!record) {
      throw new NotFoundException(`通话记录 ID ${id} 不存在`);
    }

    const updatedRecord = await this.telRecordRepository.save({
      ...record,
      ...updateTelRecordDto,
    });

    return new TelRecordVo(updatedRecord);
  }

  async remove(id: number): Promise<void> {
    const result = await this.telRecordRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`通话记录 ID ${id} 不存在`);
    }
  }

  /**
   * 批量通过会话ID查询通话记录
   * @param sessionIds 会话ID数组
   * @returns 通话记录列表（包含中文状态描述）
   */
  async findBySessionIds(sessionIds: string[]): Promise<TelRecordVo[]> {
    if (!sessionIds || sessionIds.length === 0) {
      return [];
    }

    const records = await this.telRecordRepository.find({
      where: {
        session_id: In(sessionIds),
      },
      order: {
        time: "DESC",
      },
    });

    // 收集所有唯一的 end_status
    const endStatuses = [
      ...new Set(
        records
          .filter((r) => r.end_status !== null && r.end_status !== undefined)
          .map((r) => r.end_status)
      ),
    ];

    // 批量获取状态字典
    const statusMap =
      await this.telStatusDictService.findByEndStatuses(endStatuses);

    // 映射记录并添加中文描述
    return records.map((record) => {
      const vo = new TelRecordVo(record);
      if (
        record.end_status !== null &&
        record.end_status !== undefined &&
        statusMap.has(record.end_status)
      ) {
        const statusDict = statusMap.get(record.end_status);
        vo.end_status_string_zh = statusDict.end_status_string_zh;
      }
      return vo;
    });
  }
}
