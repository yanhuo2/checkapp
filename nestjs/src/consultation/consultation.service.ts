import { Injectable } from '@nestjs/common';

@Injectable()
export class ConsultationService {
  async findByOrderId(orderId: string): Promise<any[]> {
    // 临时返回空数组，因为目前没有对应的数据表
    // orderId参数在这里被使用，但由于临时实现返回空数组，暂不需要实际使用该参数
    console.log(`查询订单ID: ${orderId} 的咨询记录`);
    return [];
  }
} 