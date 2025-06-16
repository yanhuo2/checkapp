# 数据同步功能修复方案

根据对数据同步功能代码与数据库表结构关系的分析，以下是针对发现问题的修复方案：

## 1. ID类型不一致问题修复

### 问题：
- Exam表中的`Order_ID`字段在数据库中是varchar(100)类型，但在代码中有些地方被当作int类型处理
- Orders表中的`OrderID`字段在数据库中是varchar(50)类型
- 各个关联表中的ID引用类型不统一

### 修复方案：
1. **修改Exam实体类定义**：
   ```typescript
   // 修改src/data-sync/entities/exam.entity.ts
   @Entity('Exam')
   export class ExamEntity {
     @PrimaryGeneratedColumn({ name: 'ID' })
     ID: number;
     
     @Column({ name: 'Order_ID', type: 'varchar', length: 100 })
     orderId: string; // 确保类型为varchar(100)与数据库一致
     
     @Column({ name: 'Exam_ID', type: 'varchar', length: 255 })
     examId: string;
     
     @Column({ name: 'Exam_Name', type: 'varchar', length: 255 })
     examName: string;
     
     // 其他字段...
   }
   ```

2. **修改Order_Exam实体定义**：
   ```typescript
   // 修改src/data-sync/entities/order-exam.entity.ts
   @Entity('Order_Exam')
   export class OrderExamEntity {
     @PrimaryGeneratedColumn({ name: 'ID' })
     ID: number;
     
     @Column({ name: 'OrderID', type: 'int' })
     orderId: number; // 根据数据库定义，这里应该是int类型
     
     @Column({ name: 'ExamID', type: 'int' })
     examId: number; // 根据数据库定义，这里应该是int类型
     
     // 其他字段...
   }
   ```

3. **修改Orders实体定义**：
   ```typescript
   // 修改src/data-sync/entities/order.entity.ts
   @Entity('Orders')
   export class OrderEntity {
     @PrimaryGeneratedColumn({ name: 'ID' })
     ID: number;
     
     @Column({ name: 'OrderID', type: 'varchar', length: 50, unique: true })
     orderId: string;
     
     @Column({ name: 'Customer_ID', type: 'int' })
     customerId: number;
     
     // 其他字段...
   }
   ```

4. **统一ID类型处理方式**：
   ```typescript
   // 修改src/data-sync/multi-hospital-sync.service.ts中的保存数据方法
   async saveExamData(exams: any[], apiConfig: HospitalApiConfig): Promise<void> {
     try {
       // ...
       let examMainId = null;
       if (existingExam && existingExam.length > 0) {
         examMainId = existingExam[0].ID;
         // 更新操作...
       } else {
         // 生成新ID或使用自增ID
         const newId = await this.getNextId('Exam');
         
         // 插入新记录
         await queryRunner.query(
           `INSERT INTO Exam (
             ID, Order_ID, Exam_ID, Exam_Name, Report_Datetime, Review_Datetime, 
             ReportURL, hospital_id, system_id, api_id, Created_at, Updated_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
           [
             newId,
             orderId, // 确保orderId类型与数据库一致
             examId, 
             examName,
             // 其他参数...
           ]
         );
         examMainId = newId;
       }
       
       // 处理Order_Exam关联
       if (orderId) {
         // 确保orderId和examId的类型转换正确
         const orderIdNum = parseInt(orderId, 10);
         
         // 查询是否存在关联
         const existingOrderExam = await queryRunner.query(
           `SELECT * FROM Order_Exam WHERE OrderID = ? AND ExamID = ? LIMIT 1`,
           [orderIdNum, examMainId] // 确保类型与数据库字段一致
         );
         
         if (!existingOrderExam || existingOrderExam.length === 0) {
           // 创建关联
           await queryRunner.query(
             `INSERT INTO Order_Exam (OrderID, ExamID, hospital_id, system_id, api_id) 
              VALUES (?, ?, ?, ?, ?)`,
             [orderIdNum, examMainId, apiConfig.hospitalId, apiConfig.systemId, apiConfig.id]
           );
         }
       }
       // ...
     } catch (error) {
       // 错误处理...
     }
   }
   ```

## 2. 事务处理增强

### 问题：
- 不是所有数据保存操作都使用了事务

### 修复方案：
1. **对所有关联表操作使用事务**：
   ```typescript
   // 修改src/data-sync/data-sync.service.ts中的findOrCreateCustomer方法
   async findOrCreateCustomer(customerData: any): Promise<CustomerEntity> {
     const queryRunner = this.connection.createQueryRunner();
     await queryRunner.connect();
     await queryRunner.startTransaction();
     
     try {
       // 现有的查找/创建客户逻辑...
       
       // 如果有手机号，保存客户手机号关联
       if (phone) {
         await this.saveCustomerPhoneWithTransaction(queryRunner, customer.ID, phone);
       }
       
       await queryRunner.commitTransaction();
       return customer;
     } catch (error) {
       await queryRunner.rollbackTransaction();
       this.logger.error(`保存客户数据失败: ${error.message}`);
       throw error;
     } finally {
       await queryRunner.release();
     }
   }
   
   // 新增支持事务的保存电话方法
   async saveCustomerPhoneWithTransaction(
     queryRunner: QueryRunner,
     customerId: number, 
     phone: string
   ): Promise<void> {
     // 确认Customer_Phone表结构：
     await queryRunner.query(
       `INSERT INTO Customer_Phone (Customer_ID, Phone) VALUES (?, ?)`,
       [customerId, phone]
     );
   }
   ```

2. **修改Order_Review关联保存方法**：
   ```typescript
   // 修改创建Order_Review关联的逻辑
   async createOrderReviewRelation(
     queryRunner: QueryRunner,
     orderId: string, 
     reviewId: string
   ): Promise<void> {
     // 将字符串orderId转换为数字
     const orderIdNum = parseInt(orderId, 10);
     
     // 创建关联
     await queryRunner.query(
       `INSERT INTO Order_Review (OrderID, ReviewID, hospital_id, system_id, api_id) 
        VALUES (?, ?, ?, ?, ?)`,
       [orderIdNum, reviewId, this.hospitalConfig.hospitalId, this.hospitalConfig.systemId, this.hospitalConfig.apiId]
     );
   }
   ```

3. **修改Order_Summary关联保存方法**：
   ```typescript
   // 修改创建Order_Summary关联的逻辑
   async createOrderSummaryRelation(
     queryRunner: QueryRunner,
     orderId: string, 
     summaryId: string
   ): Promise<void> {
     // 将字符串orderId转换为数字
     const orderIdNum = parseInt(orderId, 10);
     
     // 创建关联
     await queryRunner.query(
       `INSERT INTO Order_Summary (OrderID, SummaryID, hospital_id, system_id, api_id) 
        VALUES (?, ?, ?, ?, ?)`,
       [orderIdNum, summaryId, this.hospitalConfig.hospitalId, this.hospitalConfig.systemId, this.hospitalConfig.apiId]
     );
   }
   ```

## 3. 关联关系验证加强

### 问题：
- 创建关联记录前没有充分验证关联表的主键记录是否存在

### 修复方案：
1. **在创建关联前验证主记录**：
   ```typescript
   // 修改src/data-sync/data-sync.service.ts中的createOrderSummaryRelation方法
   async createOrderSummaryRelation(orderId: string, summaryId: string): Promise<void> {
     // 转换orderId为数字类型
     const orderIdNum = parseInt(orderId, 10);
     
     // 验证订单是否存在 - 使用正确的类型
     const orderExists = await this.orderRepository.findOne({
       where: { ID: orderIdNum }
     });
     
     if (!orderExists) {
       this.logger.error(`创建关联失败：订单ID ${orderIdNum} 不存在`);
       throw new Error(`订单ID ${orderIdNum} 不存在`);
     }
     
     // 验证总结是否存在
     const summaryExists = await this.summaryRepository.findOne({
       where: { summaryId: summaryId }
     });
     
     if (!summaryExists) {
       this.logger.error(`创建关联失败：总结ID ${summaryId} 不存在`);
       throw new Error(`总结ID ${summaryId} 不存在`);
     }
     
     // 创建关联记录的逻辑...
     const orderSummary = this.orderSummaryRepository.create({
       orderId: orderIdNum,  // 使用数字类型
       summaryId: summaryId,
       hospitalId: this.hospitalConfig.hospitalId,
       systemId: this.hospitalConfig.systemId,
       apiId: this.hospitalConfig.apiId
     });
     
     await this.orderSummaryRepository.save(orderSummary);
   }
   ```

2. **对其他关联表创建也增加类似的验证，确保类型正确**：
   - Order_Exam
   - Order_Review
   - Physical_Exam_Record

## 4. 错误处理优化

### 问题：
- 错误恢复机制不够精细，尤其是涉及多表关联的操作

### 修复方案：
1. **增加细粒度的错误处理和记录**：
   ```typescript
   // 修改src/data-sync/data-sync.service.ts中的syncAllCustomerDataWithStats方法
   async syncAllCustomerDataWithStats(startDate: string, endDate: string) {
     const errorLog = [];
     const stats = {
       // 现有统计字段...
       failedCustomers: 0,
       failedOrders: 0,
       // 其他失败统计...
     };
     
     try {
       // 获取客户列表...
       
       for (const item of customerList) {
         try {
           // 处理单个客户的逻辑...
         } catch (customerError) {
           stats.failedCustomers++;
           errorLog.push({
             type: 'customer',
             id: item.id,
             error: customerError.message,
             details: customerError.stack
           });
           this.logger.error(`处理客户数据时出错: ${customerError.message}`);
           continue; // 继续处理下一个客户
         }
       }
       
       // 保存错误日志到文件或数据库
       await this.saveErrorLog(errorLog, startDate, endDate);
       
       return {
         message: '数据同步完成',
         stats: {
           // 现有统计...
           failed: {
             customers: stats.failedCustomers,
             orders: stats.failedOrders,
             // 其他失败统计...
           }
         },
         errors: errorLog.length > 0
       };
     } catch (error) {
       // 处理整体同步失败...
     }
   }
   
   // 新增错误日志保存方法
   async saveErrorLog(errorLog: any[], startDate: string, endDate: string): Promise<void> {
     // 实现将错误日志保存到文件或数据库的逻辑...
   }
   ```

## 5. 命名规范统一

### 问题：
- 不同服务和实体间的命名不够统一

### 修复方案：
1. **统一实体字段命名风格**：
   将所有实体类中的字段名称统一为驼峰命名法（camelCase），同时使用@Column装饰器正确映射数据库列名：
   
   ```typescript
   // 修改src/data-sync/entities/order.entity.ts
   @Entity('Orders')
   export class OrderEntity {
     @PrimaryGeneratedColumn({ name: 'ID' })
     id: number;
     
     @Column({ name: 'OrderID', type: 'varchar', length: 50, unique: true })
     orderId: string;
     
     @Column({ name: 'Customer_ID', type: 'int' })
     customerId: number;
     
     @Column({ name: 'Order_Code', type: 'varchar', length: 50 })
     orderCode: string;
     
     // 其他字段...
   }
   ```

2. **统一方法参数命名与类型**：
   ```typescript
   // 修改方法参数命名和类型，确保与数据库一致
   async findOrderById(orderId: string): Promise<OrderEntity> {
     return this.orderRepository.findOne({
       where: { orderId: orderId }
     });
   }
   
   async getOrderById(id: number): Promise<OrderEntity> {
     return this.orderRepository.findOne({
       where: { id: id }
     });
   }
   ```

## 实施步骤

1. **创建数据库备份**：在开始修改前，确保有数据库备份
2. **代码修改优先级**：
   - 先修复ID类型不一致问题，确保与数据库表结构完全匹配
   - 然后增强事务处理
   - 接着加强关联关系验证
   - 然后优化错误处理
   - 最后统一命名规范
3. **单元测试**：为每个修改的方法编写单元测试，特别关注类型转换相关的测试
4. **集成测试**：进行完整的数据同步流程测试
5. **渐进式部署**：先在测试环境部署，确认无问题后再部署到生产环境

## 后续优化方向

1. **添加数据验证层**：在数据保存前增加验证步骤，确保数据格式正确
2. **添加性能监控**：监控数据同步过程的性能，识别瓶颈
3. **实现增量同步**：优化为只同步新增或修改的数据，减少资源消耗
4. **添加同步队列**：使用消息队列处理数据同步任务，提高系统弹性
5. **数据同步状态跟踪**：实现更详细的同步状态跟踪，方便问题排查 