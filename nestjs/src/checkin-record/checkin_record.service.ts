import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CheckinRecord } from './entities/checkin-record.entity';
import { User } from '../user/entities/user.entity';

@Injectable()
export class CheckinRecordService {
  constructor(
    @InjectRepository(CheckinRecord)
    private readonly checkinRecordRepository: Repository<CheckinRecord>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async create(checkinRecord: Partial<CheckinRecord>): Promise<CheckinRecord> {
    const record = this.checkinRecordRepository.create(checkinRecord);
    return this.checkinRecordRepository.save(record);
  }

  async findAll(): Promise<CheckinRecord[]> {
    return this.checkinRecordRepository.find();
  }

  async findOne(ID: number): Promise<CheckinRecord> {
    return this.checkinRecordRepository.findOneBy({ ID });
  }

  async findByPhone(phone: string): Promise<any[]> {
    console.log('Searching for records with phone:', phone);
    
    const query = `
      SELECT 
        cr.ID,
        cr.phone,
        cr.customer_id,
        cr.Checkin_Type_ID,
        ct.Name AS Checkin_Type_Name,
        cr.Quantity,
        cr.Unit_ID,
        cu.Name AS Unit_Name,
        DATE_FORMAT(cr.Completion_Time, '%Y-%m-%d') as Completion_Time
      FROM 
        Checkin_Record cr
      LEFT JOIN 
        Checkin_Type ct ON cr.Checkin_Type_ID = ct.ID
      LEFT JOIN 
        Checkin_Unit cu ON cr.Unit_ID = cu.ID
      WHERE 
        cr.phone = ?
      ORDER BY
        cr.ID ASC
    `;
    
    console.log('Executing query:', query);
    console.log('With parameters:', [phone]);
    
    const results = await this.checkinRecordRepository.query(query, [phone]);
    console.log('Query results:', results);
    
    return results;
  }

  async update(id: number, checkinRecord: Partial<CheckinRecord>): Promise<CheckinRecord> {
    await this.checkinRecordRepository.update(id, checkinRecord);
    return this.findOne(id);
  }

  async updateQuantity(id: number, quantity: number | null): Promise<CheckinRecord> {
    await this.checkinRecordRepository.update(id, { 
      quantity: quantity === undefined ? null : quantity
    });
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    await this.checkinRecordRepository.delete(id);
  }

  async getFields(): Promise<string[]> {
    const fields = this.checkinRecordRepository.metadata.columns.map(column => column.propertyName);
    return fields;
  }

  async findRecordByFields(
    phone: string,
    checkinTypeId: number,
    unitId: number,
    date: string,
    customer_id: string
  ): Promise<number | null> {
    const record = await this.checkinRecordRepository.findOne({
      where: {
        phone,
        checkinTypeId,
        unitId,
        completionTime: new Date(date),
        customerId: customer_id,
      },
      select: ['ID']
    });
    return record ? record.ID : null;
  }

  async createRecord(
    phone: string,
    customerId: string,
    checkinTypeId: number,
    quantity: number | null,
    unitId: number,
    date: string
  ): Promise<number | null> {
    const record = this.checkinRecordRepository.create({
      phone,
      customerId,
      checkinTypeId,
      quantity: quantity === undefined ? null : quantity,
      unitId,
      completionTime: new Date(date),
    });

    const savedRecord = await this.checkinRecordRepository.save(record);
    return savedRecord.ID;
  }
}
