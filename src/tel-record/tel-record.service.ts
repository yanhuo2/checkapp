import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Between, Like } from "typeorm";
import { TelRecord } from "./entities/tel-record.entity";
import { CreateTelRecordDto } from "./dto/create-tel-record.dto";
import { UpdateTelRecordDto } from "./dto/update-tel-record.dto";
import { QueryTelRecordDto } from "./dto/query-tel-record.dto";
import { TelRecordVo } from "./vo/tel-record.vo";

@Injectable()
export class TelRecordService {
  constructor(
    @InjectRepository(TelRecord)
    private telRecordRepository: Repository<TelRecord>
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
}
