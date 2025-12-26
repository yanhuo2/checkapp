# Hygeian 健康管理系统 - 实体与公众号API对照关系文档

本文档详细描述了项目中的数据库实体与公众号API接口之间的对照关系，用于指导API接口的实现。

## 1. 概述

公众号API文档定义了7个主要接口，涉及体检报告的查询、下载和订单管理。通过分析项目中的实体文件，我们可以建立实体与API响应数据之间的映射关系。

## 2. 核心实体分析

### 2.1 订单相关实体

#### Order (订单主表)
- **文件位置**: `src/order/entities/order.entity.ts`
- **数据库表**: `Orders`
- **主要字段**:
  - `ID` → API中的 `id`
  - `userId` → 关联客户信息 (Customer_ID)
  - `orderCode` → API中的 `code` (订单流水号)
  - `orderTime` → 订单时间（业务时间，非创建时间）
  - `orderType` → API中的 `orderType`
  - `checkGroupId` → API中的 `checkGroupId`
  - `checkGroupName` → API中的 `checkGroupName`
  - `pkgName` → API中的 `pkgName`
  - `cost` → API中的 `cost` (订单金额)
  - `charge` → API中的 `charge` (付款金额)
  - `isVip` → API中的 `isVIP` (是否VIP)
  - `bizType` → 体检类型
  - `subBizType` → 体检类别
  - `hospitalId` → 医院ID
  - `systemId` → 系统ID
  - `apiId` → 数据源ID

#### CustomerEntity (客户信息表)
- **文件位置**: `src/customer/entities/customer.entity.ts`
- **数据库表**: `Customer`
- **主要字段**:
  - `ID` → 客户唯一标识
  - `customerNumber` → API中的 `customerIdentity.idNumber` (身份证号)
  - `name` → API中的 `customerName`
  - `gender` → API中的 `customerGender`
  - `birthday` → API中的 `customerDob`
  - `email` → 客户邮箱
  - `address` → API中的 `contactAddress` (联系地址)
  - `occupation` → 职业信息
  - `marital_status` → 婚姻状况
  - `insurance_type` → 医保类型
  - `blood_type` → 血型
  - `emergency_contact` → API中的 `contactName` (紧急联系人姓名)
  - `emergency_phone` → 紧急联系人电话

#### CustomerPhoneEntity (客户电话表)
- **文件位置**: `src/data-sync/entities/customer-phone.entity.ts`
- **数据库表**: `Customer_Phone`
- **主要字段**:
  - `phone` → API中的 `contactPhone`

### 2.2 检查相关实体

#### ExamEntity (检查主表)
- **文件位置**: `src/data-sync/entities/exam.entity.ts` 和 `src/exam/entities/exam.entity.ts`
- **数据库表**: `Exam`
- **主要字段**:
  - `ID` → API中的 `exams[].id`
  - `Exam_Name` → API中的 `exams[].name`
  - `Report_Datetime` → API中的 `exams[].reportDateTime`
  - `Review_Datetime` → API中的 `exams[].reviewDateTime`
  - `ReportURL` → 报告下载链接

#### ExamDetails (检查详情表)
- **文件位置**: `src/exam/entities/exam-details.entity.ts`
- **数据库表**: `Exam_Details`
- **主要字段**:
  - `ID` → API中的 `exams[].results[].id`
  - `Exam_Main_ID` → 关联检查主表
  - `Item_Name` → API中的 `exams[].results[].itemName`
  - `Text_Value` → API中的 `exams[].results[].textValue`
  - `Diagnosis` → API中的 `exams[].results[].diagnosis`
  - `Unit` → API中的 `exams[].results[].unit`
  - `Ref_Range` → API中的 `exams[].results[].refRange`
  - `Hint` → API中的 `exams[].results[].hint`
  - `Result_Flag` → API中的 `exams[].results[].resultFlag`
  - `Is_Risk` → API中的 `exams[].results[].isRisk`
  - `Sort` → API中的 `exams[].results[].sort`

#### OrderExam (订单检查关联表)
- **文件位置**: `src/exam/entities/order-exam.entity.ts`
- **数据库表**: `Order_Exam`
- **作用**: 建立订单与检查项目的多对多关系

### 2.3 小结相关实体

#### SummaryEntity (小结表)
- **文件位置**: `src/data-sync/entities/summary.entity.ts`
- **数据库表**: `Summary`
- **主要字段**:
  - `ID` → API中的 `summaries[].id`
  - `diagnosisCode` → 诊断编码
  - `diagnosisName` → API中的 `summaries[].diagnosisName`
  - `summaryAdvise` → API中的 `summaries[].summaryAdvise`
  - `consultAdvise` → API中的 `summaries[].consultAdvise`
  - `sort` → API中的 `summaries[].sort`

#### OrderSummaryEntity (订单小结关联表)
- **文件位置**: `src/data-sync/entities/order-summary.entity.ts`
- **数据库表**: `Order_Summary`
- **作用**: 建立订单与小结的多对多关系

### 2.4 报告相关实体

#### ReviewEntity (报告表)
- **文件位置**: `src/data-sync/entities/review.entity.ts`
- **数据库表**: `Review`
- **主要字段**:
  - `ID` → 报告唯一标识
  - `reportName` → API中的 `items[].name`
  - `status` → API中的 `items[].status`
  - `version` → API中的 `items[].version`
  - `generateDateTime` → API中的 `items[].generateDateTime`
  - `reportUrl` → 报告下载链接

#### OrderReviewEntity (订单报告关联表)
- **文件位置**: `src/data-sync/entities/order-review.entity.ts`
- **数据库表**: `Order_Review`
- **作用**: 建立订单与报告的多对多关系

## 3. API接口与实体对照表

### 3.1 获取报告列表 (`/api/report/health-check/report/list`)

**请求参数映射**:
- `orderId` → `OrderEntity.ID`

**响应数据映射**:
```typescript
{
  items: ReviewEntity[] → {
    name: ReviewEntity.reportName,
    status: ReviewEntity.status,
    version: ReviewEntity.version,
    generateDateTime: ReviewEntity.generateDateTime
  },
  totalCount: 查询结果总数
}
```

**关联查询**:
```sql
SELECT r.* FROM Review r
JOIN Order_Review or ON r.ID = or.ReviewID
WHERE or.OrderID = :orderId
```

### 3.2 下载报告 (`/api/report/health-check/report/download`)

**查询参数映射**:
- `orderId` → `OrderEntity.ID`
- `name` → `ReviewEntity.reportName`

**实现逻辑**:
通过订单ID和报告名称查找对应的报告文件URL，返回文件流。

### 3.3 获取订单详情 (`/api/report/health-check/order/get`)

**查询参数映射**:
- `id` → `Order.ID`

**响应数据映射**:
```typescript
{
  // 订单基本信息
  id: Order.ID,
  code: Order.orderCode,
  // createDateTime: 缺失字段，需要新增
  completedDateTime: Order.orderTime, // 使用订单时间作为完成时间
  orderType: Order.orderType,
  checkGroupId: Order.checkGroupId,
  checkGroupName: Order.checkGroupName,
  pkgName: Order.pkgName,
  cost: Order.cost,
  charge: Order.charge,
  isVIP: Order.isVip,
  
  // 客户信息 (通过 customerId 关联)
  customerName: Customer.name,
  customerGender: Customer.gender,
  customerDob: Customer.birthday,
  customerIdentity: {
    idType: "身份证", // 默认字符串
    idNumber: Customer.customerNumber
  },
  contactName: Customer.emergency_contact,
  contactPhone: CustomerPhone.phone, // 通过Customer_Phone表查询
  contactAddress: Customer.address,
  
  // 检查信息 (通过 Order_Exam 关联)
  exams: [{
    id: ExamEntity.ID,
    name: ExamEntity.Exam_Name,
    reportDateTime: ExamEntity.Report_Datetime,
    reviewDateTime: ExamEntity.Review_Datetime,
    results: [{
      id: ExamDetails.ID,
      itemName: ExamDetails.Item_Name,
      textValue: ExamDetails.Text_Value,
      diagnosis: ExamDetails.Diagnosis,
      unit: ExamDetails.Unit,
      refRange: ExamDetails.Ref_Range,
      hint: ExamDetails.Hint,
      resultFlag: ExamDetails.Result_Flag,
      isRisk: ExamDetails.Is_Risk,
      sort: ExamDetails.Sort
    }]
  }],
  
  // 小结信息 (通过 Order_Summary 关联)
  summaries: [{
    id: SummaryEntity.ID,
    diagnosisName: SummaryEntity.diagnosisName,
    summaryAdvise: SummaryEntity.summaryAdvise,
    consultAdvise: SummaryEntity.consultAdvise,
    sort: SummaryEntity.sort
  }]
}
```

### 3.4 获取订单列表 (`/api/report/health-check/order/list`)

**请求参数映射**:
- `code` → `Order.orderCode`
- `customerName` → `Customer.name`
- `customerIdentity` → `Customer.customerNumber` (身份证号)
- `patientId` → 需要新增字段 (就诊卡号)
- `timePeriodType` → 查询条件类型
- `startDateTime/endDateTime` → 时间范围过滤

**响应数据映射**:
与订单详情类似，但返回数组格式，不包含 `exams`、`summaries`、`conclusions` 详细信息。

### 3.5 获取检查单详情 (`/api/report/health-check/exam/get`)

**查询参数映射**:
- `id` → `ExamEntity.ID`

**响应数据映射**:
```typescript
{
  id: ExamEntity.ID,
  name: ExamEntity.Exam_Name,
  reportDateTime: ExamEntity.Report_Datetime,
  reviewDateTime: ExamEntity.Review_Datetime,
  results: ExamDetails[] // 通过 Exam_Main_ID 关联
}
```

### 3.6 下载检查单报告 (`/api/report/health-check/exam/download-report`)

**查询参数映射**:
- `id` → `ExamEntity.ID`

**实现逻辑**:
通过检查单ID查找对应的报告URL，返回文件流。

### 3.7 查询检查历史记录 (`/api/report/health-check/exam/history`)

**请求参数映射**:
- `customerName` → `Customer.name`
- `customerIdentity` → `Customer.customerNumber` (身份证号)
- `unionId` → 需要新增字段到 `ExamEntity` (组套ID)

## 4. 缺失字段分析

通过对比API文档和现有实体，发现以下字段在当前实体中缺失，需要补充：

### 4.1 订单相关缺失字段

**完全缺失的字段**:
- `tenantId` (机构ID)
- `patientId` (就诊卡号) - 与身份证号不同的就诊卡号
- `createDateTime` (创建时间) - 订单记录的创建时间
- `companyId` (单位ID)
- `companyName` (单位名称)
- `deptName` (部门名称)
- `regDateTime` (登记时间)
- `checkDateTime` (到检时间)
- `abnormalCount` (异常数量)
- `pkgId` (套餐ID) - 只有套餐名称，缺少ID

**已有字段可直接使用**:
- `cost` → `Order.cost` (订单金额)
- `charge` → `Order.charge` (付款金额)
- `isVIP` → `Order.isVip` (是否VIP)
- `completedDateTime` → `Order.orderTime` (完成时间，使用订单时间)
- `customerIdentity.idType` → 固定值 "身份证"
- `customerIdentity.idNumber` → `Customer.customerNumber` (身份证号)
- `contactName` → `Customer.emergency_contact` (紧急联系人姓名)
- `contactAddress` → `Customer.address` (联系地址)
- `contactPhone` → `CustomerPhone.phone` (通过Customer_Phone表查询)

### 4.2 检查相关缺失字段
- `tenantId` (机构ID)
- `unitType` (组套类别)
- `unionId` (组套ID)
- `haveReport` (是否有报告)
- `itemDataType` (数据类型)

### 4.3 小结相关缺失字段
- `isCritical` (是否重大阳性)
- `level` (重点关注度)
- `rechecks` (复查建议) - 需要新建关联表

### 4.4 结论相关缺失实体
API中定义的 `conclusions` 数组在当前实体中完全缺失，需要新建：
- `ConclusionEntity` (结论表)
- `OrderConclusionEntity` (订单结论关联表)
- `ConclusionRecheckEntity` (结论复查建议表)

## 5. 建议的实现步骤

1. **补充缺失字段**: 在现有实体中添加缺失的字段
2. **新建缺失实体**: 创建结论相关的实体
3. **建立关联关系**: 确保所有实体间的关联关系正确
4. **实现API接口**: 基于实体映射关系实现各个API接口
5. **数据迁移**: 如果需要，准备数据迁移脚本

## 6. 注意事项

1. **数据一致性**: 确保API返回的数据与数据库中的数据保持一致
2. **性能优化**: 对于复杂查询，考虑使用适当的索引和查询优化
3. **权限控制**: 实现适当的权限控制，确保用户只能访问自己的数据
4. **错误处理**: 实现完善的错误处理机制
5. **数据验证**: 对输入参数进行适当的验证

---

**文档版本**: 1.0  
**创建日期**: 2025-12-25  
**最后更新**: 2025-12-25
