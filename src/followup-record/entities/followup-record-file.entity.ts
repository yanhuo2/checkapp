import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { FollowupRecord } from './followup-record.entity';

/**
 * 随访记录文件实体
 * 对应数据库表 Followup_Record_File
 */
@Entity('Followup_Record_File')
export class FollowupRecordFile {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'record_id', comment: '关联的随访记录ID' })
  recordId: number;

  @Column({ name: 'file_name', length: 255, comment: '原始文件名' })
  fileName: string;

  @Column({ name: 'file_path', length: 500, comment: '文件存储路径' })
  filePath: string;

  @Column({ name: 'file_size', type: 'bigint', comment: '文件大小（字节）' })
  fileSize: number;

  @Column({ name: 'file_type', length: 100, comment: '文件类型（MIME类型）' })
  fileType: string;

  @Column({ name: 'uuid_name', length: 100, comment: 'UUID编码的文件名' })
  uuidName: string;

  @Column({ 
    name: 'upload_time', 
    type: 'timestamp', 
    default: () => 'CURRENT_TIMESTAMP',
    comment: '上传时间' 
  })
  uploadTime: Date;

  @CreateDateColumn({ name: 'create_time', comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time', comment: '更新时间' })
  updateTime: Date;

  // 关联到随访记录
  @ManyToOne(() => FollowupRecord, (record) => record.files, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'record_id' })
  record: FollowupRecord;
}
