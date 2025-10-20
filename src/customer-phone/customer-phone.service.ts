import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Connection } from 'typeorm';
import { CustomerPhone } from './customer-phone.entity';
import { CreateCustomerPhoneDto } from './dto/create-customer-phone.dto';
import { UpdateCustomerPhoneDto } from './dto/update-customer-phone.dto';

/**
 * 客户手机号码服务
 */
@Injectable()
export class CustomerPhoneService {
  private readonly logger = new Logger(CustomerPhoneService.name);

  constructor(
    @InjectRepository(CustomerPhone)
    private readonly customerPhoneRepository: Repository<CustomerPhone>,
    private readonly connection: Connection,
  ) {}

  /**
   * 获取客户的所有手机号码
   */
  async findByCustomerId(customerId: number): Promise<CustomerPhone[]> {
    try {
      const phones = await this.customerPhoneRepository.find({
        where: { customerId },
        order: { isPrimary: 'DESC', ID: 'ASC' },
      });

      return phones;
    } catch (error) {
      this.logger.error(`获取客户 ${customerId} 的手机号码失败:`, error);
      throw error;
    }
  }

  /**
   * 添加客户手机号码
   */
  async create(createDto: CreateCustomerPhoneDto): Promise<CustomerPhone> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 检查同一客户是否已绑定相同手机号（只有非空号码才检查）
      if (createDto.phone && createDto.phone.trim()) {
        const existingPhone = await queryRunner.manager.findOne(CustomerPhone, {
          where: { 
            phone: createDto.phone,
            customerId: createDto.customerId 
          },
        });

        if (existingPhone) {
          throw new ConflictException('该手机号码已绑定到当前客户');
        }
      }

      // 如果设置为主要号码，需要先将该客户的其他号码设为非主要
      if (createDto.isPrimary) {
        await queryRunner.manager.update(
          CustomerPhone,
          { customerId: createDto.customerId },
          { isPrimary: 0 },
        );
      }

      // 创建新的手机号码记录
      const phone = queryRunner.manager.create(CustomerPhone, {
        customerId: createDto.customerId,
        phone: createDto.phone,
        label: createDto.label || '本人',
        isPrimary: createDto.isPrimary ? 1 : 0,
      });

      const result = await queryRunner.manager.save(phone);

      await queryRunner.commitTransaction();

      this.logger.log(`成功添加客户 ${createDto.customerId} 的手机号码: ${createDto.phone}`);
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('添加手机号码失败:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 更新手机号码
   */
  async update(id: number, updateDto: UpdateCustomerPhoneDto): Promise<CustomerPhone> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const phone = await queryRunner.manager.findOne(CustomerPhone, { where: { ID: id } });

      if (!phone) {
        throw new NotFoundException('手机号码记录不存在');
      }

      // 如果更新手机号，检查同一客户是否已绑定相同号码（只有非空号码才检查）
      if (updateDto.phone !== undefined && updateDto.phone !== phone.phone) {
        if (updateDto.phone && updateDto.phone.trim()) {
          const existingPhone = await queryRunner.manager.findOne(CustomerPhone, {
            where: { 
              phone: updateDto.phone,
              customerId: phone.customerId 
            },
          });

          if (existingPhone) {
            throw new ConflictException('该手机号码已绑定到当前客户');
          }
        }

        phone.phone = updateDto.phone;
      }

      // 更新标签
      if (updateDto.label !== undefined) {
        phone.label = updateDto.label;
      }

      // 如果设置为主要号码，需要先将该客户的其他号码设为非主要
      if (updateDto.isPrimary !== undefined) {
        if (updateDto.isPrimary) {
          await queryRunner.manager.update(
            CustomerPhone,
            { customerId: phone.customerId },
            { isPrimary: 0 },
          );
        }
        phone.isPrimary = updateDto.isPrimary ? 1 : 0;
      }

      const result = await queryRunner.manager.save(phone);

      await queryRunner.commitTransaction();

      this.logger.log(`成功更新手机号码记录 ${id}`);
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('更新手机号码失败:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 删除手机号码
   */
  async delete(id: number): Promise<void> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const phone = await queryRunner.manager.findOne(CustomerPhone, { where: { ID: id } });

      if (!phone) {
        throw new NotFoundException('手机号码记录不存在');
      }

      // 检查是否是该客户的唯一号码
      const phoneCount = await queryRunner.manager.count(CustomerPhone, {
        where: { customerId: phone.customerId },
      });

      if (phoneCount <= 1) {
        throw new ConflictException('客户至少需要保留一个手机号码');
      }

      await queryRunner.manager.delete(CustomerPhone, { ID: id });

      // 如果删除的是主要号码，将第一个号码设为主要
      if (phone.isPrimary === 1) {
        const firstPhone = await queryRunner.manager.findOne(CustomerPhone, {
          where: { customerId: phone.customerId },
          order: { ID: 'ASC' },
        });

        if (firstPhone) {
          await queryRunner.manager.update(
            CustomerPhone,
            { ID: firstPhone.ID },
            { isPrimary: 1 },
          );
        }
      }

      await queryRunner.commitTransaction();

      this.logger.log(`成功删除手机号码记录 ${id}`);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('删除手机号码失败:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * 设置主要号码
   */
  async setPrimary(id: number): Promise<CustomerPhone> {
    const queryRunner = this.connection.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const phone = await queryRunner.manager.findOne(CustomerPhone, { where: { ID: id } });

      if (!phone) {
        throw new NotFoundException('手机号码记录不存在');
      }

      // 先将该客户的所有号码设为非主要
      await queryRunner.manager.update(
        CustomerPhone,
        { customerId: phone.customerId },
        { isPrimary: 0 },
      );

      // 再将指定号码设为主要
      await queryRunner.manager.update(
        CustomerPhone,
        { ID: id },
        { isPrimary: 1 },
      );

      const result = await queryRunner.manager.findOne(CustomerPhone, { where: { ID: id } });

      await queryRunner.commitTransaction();

      this.logger.log(`成功设置手机号码 ${id} 为主要号码`);
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('设置主要号码失败:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}

