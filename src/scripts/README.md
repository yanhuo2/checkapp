# 测试脚本使用说明

本目录包含用于测试体检数据同步功能的脚本。这些脚本可以帮助验证修改后的代码是否能够正确地将体检数据插入到Physical_Exam_Record表中。

## 环境准备

在运行脚本前，请确保已安装以下依赖：

```bash
npm install axios mysql2 dotenv
```

## 脚本说明

### 1. test-physical-exam-data.js

该脚本用于测试单个订单的体检数据同步功能。

脚本执行以下步骤：
1. 连接数据库并检查是否已有测试记录
2. 如果有测试记录，先删除这些记录
3. 调用API同步体检数据
4. 验证记录是否已成功插入

### 2. test-physical-exam-data-batch.js

该脚本用于批量测试多个订单的体检数据同步功能。

脚本执行过程类似于单个测试脚本，但可以配置多个订单进行批量测试，并在最后生成测试结果摘要。

### 3. test-physical-exam-data-mock.js

该脚本用于在不依赖外部API的情况下，通过直接插入模拟数据测试Physical_Exam_Record表的功能。

脚本执行以下步骤：
1. 连接数据库并检查是否已有测试记录
2. 如果有测试记录，先删除这些记录
3. 直接插入模拟体检数据到Physical_Exam_Record表
4. 验证记录是否已成功插入

这个脚本特别适用于以下情况：
- 外部API不可用或访问受限时
- 需要快速验证数据库表结构和逻辑是否正确时
- 开发和测试环境中需要生成测试数据时

## 配置说明

所有脚本都需要进行适当配置才能正常运行：

1. 数据库连接配置：脚本会自动从项目的.env文件中读取以下配置：
   - DB_HOST (默认为localhost)
   - DB_PORT (默认为3306)
   - DB_USERNAME (默认为root)
   - DB_PASSWORD
   - DB_DATABASE (默认为check_in_app)

2. 测试配置：
   - 测试的订单ID
   - 订单编码
   - 客户身份证号
   - API配置ID (仅API测试脚本需要)

目前的配置针对黄冈市中医院（体软）的样例订单：
- 订单ID: 3a16df08-7f36-3e22-42f3-5b36b92fde16
- 订单编码: 2412160034
- 客户: 42282220020702253X (李宏伟)
- API ID: 4

## 运行测试

确保NestJS服务正在运行，然后执行以下命令：

```bash
# 单个订单API测试
node src/scripts/test-physical-exam-data.js

# 批量订单API测试
node src/scripts/test-physical-exam-data-batch.js

# 模拟数据测试 (不依赖外部API)
node src/scripts/test-physical-exam-data-mock.js
```

## 问题排查

如果测试失败，请检查以下几点：

1. 数据库连接是否正确
2. 相关表结构是否完整
3. 测试使用的订单ID和客户ID是否存在于数据库中
4. API测试中，外部API是否可访问
5. API配置信息是否正确

## 测试结果

测试脚本会在控制台输出详细的测试过程和结果，包括：
- API调用响应
- 插入记录的详细信息（身高、体重、BMI、血压等）
- 测试结果摘要

## 通话记录反推随访数据脚本

### 4. generate-followup-from-tel-records.ts

该脚本用于根据通话记录表(Tel_Record)的数据，反推生成随访实例表(Followup_Task)和随访记录表(Followup_Record)的数据。

脚本功能包括：
- 读取通话记录数据并进行预处理
- 处理被叫号码的0086前缀
- 通过被叫号码查找对应的客户ID
- 通过座席信息查找对应的客服ID  
- 根据通话状态映射任务状态和联系结果
- 创建随访实例和随访记录
- 建立三表之间的关联关系
- 提供详细的处理统计和错误报告

### 5. run-followup-generator.ts

该脚本是通话记录反推随访数据的独立运行器，不依赖NestJS应用上下文，可以直接运行。

### 运行通话记录反推脚本

```bash
# 使用NestJS应用上下文运行（推荐）
npx ts-node src/scripts/generate-followup-from-tel-records.ts

# 使用独立运行器运行
npx ts-node src/scripts/run-followup-generator.ts
```

### 脚本配置说明

脚本会自动从项目的.env文件中读取数据库配置：
- DB_HOST (默认为localhost)
- DB_PORT (默认为3306) 
- DB_USERNAME (默认为root)
- DB_PASSWORD
- DB_DATABASE (默认为check_in_app)

### 处理逻辑说明

1. **被叫号码处理**：自动去除0086前缀
2. **任务状态映射**：
   - 正常通话 → completed (已完成)
   - 未接通/用户放弃/系统问题 → pending (待处理)
   - 黑名单 → cancelled (已取消)
3. **联系结果映射**：
   - 正常通话 → "已接通"
   - 未接通 → "未接通"
   - 用户挂断 → "用户挂断"
   - 系统繁忙 → "系统繁忙"
   - 等等...
4. **固定值设置**：
   - 字典ID固定为13（普通检后随访任务历史）
   - 联系方式固定为"phone"
   - 客户配合度固定为5星
   - 任务开始时间固定为"2025-01-01 23:59:59"

## 注意事项

1. 测试前请确保NestJS服务已启动（仅限generate-followup-from-tel-records.ts）
2. 测试脚本会删除已有的测试记录，请谨慎在生产环境中使用
3. 如果需要测试其他订单，请修改脚本中的测试配置
4. 通话记录反推脚本会跳过已经关联了随访记录的通话记录，避免重复处理
5. 脚本支持事务处理，确保数据一致性