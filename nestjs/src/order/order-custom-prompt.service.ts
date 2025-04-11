import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderCustomPrompt } from './entities/order-custom-prompt.entity';
import {
  CreateOrderCustomPromptDto,
  UpdateOrderCustomPromptDto,
} from './dto/order-custom-prompt.dto';

@Injectable()
export class OrderCustomPromptService {
  constructor(
    @InjectRepository(OrderCustomPrompt)
    private orderCustomPromptRepository: Repository<OrderCustomPrompt>,
  ) {}

  async create(
    createDto: CreateOrderCustomPromptDto,
  ): Promise<OrderCustomPrompt> {
    const customPrompt = this.orderCustomPromptRepository.create(createDto);
    return this.orderCustomPromptRepository.save(customPrompt);
  }

  async findByOrderId(orderId: string): Promise<OrderCustomPrompt> {
    return this.orderCustomPromptRepository.findOne({ where: { orderId } });
  }

  async update(
    orderId: string,
    updateDto: UpdateOrderCustomPromptDto,
  ): Promise<OrderCustomPrompt> {
    const customPrompt = await this.findByOrderId(orderId);

    if (customPrompt) {
      // 更新现有记录
      customPrompt.customPrompt = updateDto.customPrompt;
      return this.orderCustomPromptRepository.save(customPrompt);
    } else {
      // 创建新记录
      return this.create({ orderId, customPrompt: updateDto.customPrompt });
    }
  }

  async remove(orderId: string): Promise<void> {
    await this.orderCustomPromptRepository.delete({ orderId });
  }
}
