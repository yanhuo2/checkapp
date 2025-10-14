import { Entity, Column, PrimaryColumn } from 'typeorm';

/**
 * 通话状态字典实体
 * 存储TCCC接口返回的通话结束状态及其中文描述
 */
@Entity('Tel_Status_Dict')
export class TelStatusDict {
  /**
   * 结束状态代码（TCCC接口返回值）
   */
  @PrimaryColumn({ type: 'int', comment: '结束状态代码（TCCC接口返回值）' })
  end_status: number;

  /**
   * 结束状态英文标识符
   */
  @Column({
    type: 'varchar',
    length: 64,
    comment: '结束状态英文标识符',
  })
  end_status_string: string;

  /**
   * 结束状态中文描述
   */
  @Column({
    type: 'varchar',
    length: 128,
    comment: '结束状态中文描述',
  })
  end_status_string_zh: string;
}

