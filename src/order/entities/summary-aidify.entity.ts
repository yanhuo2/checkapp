import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

/**
 * 阳性小结Dify解析实体类
 */
@Entity('Summary_AiDify')
export class SummaryAiDify {
  @ApiProperty({
    description: '阳性小结Dify解析ID',
    example: 1,
    readOnly: true
  })
  @PrimaryGeneratedColumn()
  ID: number;

  @ApiProperty({
    description: '阳性小结ID',
    example: 2193,
    required: true
  })
  @Column({ name: 'SummaryID', type: 'int' })
  summaryId: number;

  @ApiProperty({
    description: '阳性小结名称',
    example: '血尿素偏高',
    required: false
  })
  @Column({ name: 'DiagnosisName', type: 'varchar', length: 255, nullable: true })
  diagnosisName: string;

  @ApiProperty({
    description: '阳性小结解析',
    example: '血尿素偏高可能指示肾功能不全或脱水...',
    required: false
  })
  @Column({ name: 'Content', type: 'varchar', length: 1000, nullable: true })
  content: string;

  @ApiProperty({
    description: '复查时间/月',
    example: 3,
    required: false
  })
  @Column({ name: 'Interval', type: 'int', nullable: true })
  interval: number;

  @ApiProperty({
    description: '复查项目',
    example: '肾功能检查',
    required: false
  })
  @Column({ name: 'CheckItem', type: 'varchar', length: 255, nullable: true })
  checkItem: string;

  @ApiProperty({
    description: '饮食建议',
    example: '适量减少高蛋白食物的摄入，增加水分摄入',
    required: false
  })
  @Column({ name: 'Food', type: 'varchar', length: 255, nullable: true })
  food: string;

  @ApiProperty({
    description: '运动建议',
    example: '轻度至中度运动，如散步，每天30分钟',
    required: false
  })
  @Column({ name: 'Exercise', type: 'varchar', length: 255, nullable: true })
  exercise: string;
}