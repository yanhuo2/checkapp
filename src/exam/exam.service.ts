import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Exam } from './entities/exam.entity';
import { ExamDetails } from './entities/exam-details.entity';
import { OrderExam } from './entities/order-exam.entity';

@Injectable()
export class ExamService {
  constructor(
    @InjectRepository(Exam)
    private examsRepository: Repository<Exam>,
    
    @InjectRepository(ExamDetails)
    private examDetailsRepository: Repository<ExamDetails>,
    
    @InjectRepository(OrderExam)
    private orderExamRepository: Repository<OrderExam>,
  ) {}

  async create(exam: Partial<Exam>): Promise<Exam> {
    return this.examsRepository.save(exam);
  }

  async update(examId: number, exam: Partial<Exam>): Promise<Exam> {
    await this.examsRepository.update(examId, exam);
    return this.findOne(examId);
  }

  async findOne(examId: number): Promise<Exam> {
    return this.examsRepository.findOne({
      where: { ID: examId },
    });
  }
  
  // 根据订单ID查询检查项目
  async findByOrderId(orderId: string): Promise<any[]> {
    // 查询订单与检查项目的关联
    const orderExams = await this.orderExamRepository.find({
      where: { OrderID: parseInt(orderId) },
    });
    
    if (!orderExams || orderExams.length === 0) {
      return [];
    }
    
    // 获取所有检查项目ID
    const examIds = orderExams.map((oe) => oe.ExamID);
    
    // 查询检查项目详情
    return this.examsRepository.find({
      where: { ID: In(examIds) },
    });
  }
  
  // 根据订单ID查询检查项目详情
  async findDetailsByOrderId(orderId: string): Promise<any[]> {
    // 首先查询Order_Exam表获取与该订单关联的所有检查项目ID
    const orderExams = await this.orderExamRepository.find({
      where: { OrderID: parseInt(orderId) },
    });
    
    if (!orderExams || orderExams.length === 0) {
      return [];
    }
    
    // 获取所有检查项目ID
    const examIds = orderExams.map((oe) => oe.ExamID);
    
    // 查询检查项目详情
    return this.examDetailsRepository.find({
      where: { Exam_Main_ID: In(examIds) },
      order: { ID: 'ASC' },
    });
  }
  
  // 根据检查项目ID查询详情
  async findDetailsByExamId(examId: string): Promise<any[]> {
    return this.examDetailsRepository.find({
      where: { Exam_Main_ID: parseInt(examId) },
      order: { ID: 'ASC' },
    });
  }
  
  // 根据订单ID查询Order_Exam表中的数据
  async findOrderExamsByOrderId(orderId: string): Promise<any[]> {
    return this.orderExamRepository.find({
      where: { OrderID: parseInt(orderId) },
      order: { ID: 'ASC' },
    });
  }
}
