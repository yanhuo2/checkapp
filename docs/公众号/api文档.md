# Hygeian 健康管理系统 API 接口文档

本文档详细描述了 Hygeian 健康管理系统的各个 API 接口，包括请求参数、响应数据结构等详细信息。

## 9. 体检报告相关接口

### 9.1 获取报告列表

- **接口地址**: `/api/report/health-check/report/list`
- **请求方式**: `POST`
- **功能描述**: 获取体检报告列表
- **请求参数**:
  ```typescript
  {
    orderId: string; // 订单ID，要查询报告的订单唯一标识
  }
  ```
- **响应数据**:
  ```typescript
  {
    items: {
      name: string;                // 名称，报告的名称
      status: string;                // 状态，报告的状态
      version: string;               // 版本，报告的版本
      generateDateTime?: string;     // 生成时间，报告的生成时间
    }[];
    totalCount: number;              // 总数量，符合条件的报告总数
  }
  ```

### 9.2 下载报告

- **接口地址**: `/api/report/health-check/report/download`
- **请求方式**: `GET`
- **功能描述**: 下载指定的体检报告
- **查询参数**:
  - `orderId`: 订单ID，报告所属订单的唯一标识
  - `name`: 报告名称，要下载的报告名称
- **响应数据**:
  ```typescript
  string // 文件流，返回报告文件流
  ```

### 9.3 获取订单详情

- **接口地址**: `/api/report/health-check/order/get`
- **请求方式**: `GET`
- **功能描述**: 获取体检订单的详细信息
- **查询参数**:
  - `id`: 订单ID，要查询的订单唯一标识
- **响应数据**:
  ```typescript
  {
    id: string;                    // 订单ID，订单的唯一标识符
    tenantId?: string;             // 机构Id，机构的唯一标识
    code: string;                  // 订单流水号，订单的流水号
    patientId?: string;            // 就诊卡号，患者的就诊卡号
    customerName: string;          // 客户姓名，客户的姓名
    customerGender: string;        // 客户性别，客户的性别
    customerDob?: string;          // 客户生日，客户的生日
    customerIdentity: {
      idType: string;              // 证件类型，证件的类型
      idNumber: string;            // 证件号码，证件的号码
    };
    contactName?: string;          // 联系人姓名，联系人的姓名
    contactPhone?: string;         // 联系电话，联系人的电话
    contactAddress?: string;       // 联系地址，联系人的地址
    isVIP: boolean;                // 是否VIP，是否为VIP客户
    orderType: string;             // 订单类型：个检、团检，订单的类型
    checkGroupId?: string;         // 团检计划Id，团检计划的唯一标识
    checkGroupName?: string;       // 团检计划名称，团检计划的名称
    companyId?: string;            // 单位Id，单位的唯一标识
    companyName?: string;          // 单位名称，单位的名称
    deptName?: string;             // 部门名称，部门的名称
    pkgId?: string;                // 套餐Id，套餐的唯一标识
    pkgName?: string;              // 套餐名称，套餐的名称
    cost?: number;                 // 订单金额，订单的金额
    charge?: number;               // 付款金额，订单的付款金额
    createDateTime: string;        // 创建时间，订单的创建时间
    regDateTime?: string;          // 登记时间，订单的登记时间
    checkDateTime?: string;        // 到检时间，订单的到检时间
    completedDateTime?: string;    // 完成时间，订单的完成时间
    abnormalCount: number;         // 异常数量，阳性分科小结的数量
    exams: {
      id: string;                  // Id，检查的唯一标识
      tenantId?: string;           // 机构Id，机构的唯一标识
      orderId: string;             // 订单Id，订单的唯一标识
      name: string;                // 检查名称，检查的名称
      unitType: string;            // 组套类别，组套的类别
      unionId: string;             // 组套id，组套的唯一标识
      reportDateTime?: string;     // 报告时间，报告的生成时间
      reviewDateTime?: string;     // 审核时间，报告的审核时间
      haveReport: boolean;         // 是否有报告，是否已有报告
      results: {
        id: string;                // Id，结果的唯一标识
        itemName: string;          // 指标名称，指标的名称
        textValue: string;         // 结果值/所见（医技类），结果值或所见
        diagnosis?: string;        // 诊断（医技类），诊断信息
        unit?: string;             // 单位，结果的单位
        refRange?: string;         // 参考范围，参考范围
        hint?: string;             // 提示，提示信息
        resultFlag?: string;       // 值标识，值的标识
        isRisk: boolean;           // 是否阳性，是否为阳性
        sort: number;              // 排序，排序权重
        itemDataType: string;      // 数据类型，数据的类型
      }[];
    }[];
    summaries: {
      id: string;                  // Id，小结的唯一标识
      diagnosisName: string;       // 诊断名称，诊断的名称
      summaryAdvise?: string;      // 综合建议，综合建议
      consultAdvise?: string;      // 就诊建议，就诊建议
      isCritical: boolean;         // 是否重大阳性，是否为重大阳性
      sort: number;                // 排序，排序权重
      rechecks: {
        monthes?: number;          // 间隔月份，复查间隔的月份
        unionName: string;         // 复查项目名称，复查项目的名称
      }[];
      level: number;               // 重点关注度，关注度级别
    }[];
    conclusions: {
      id: string;                  // Id，结论的唯一标识
      name: string;                // 总检结论名称，总检结论的名称
      conclusionType?: string;     // 体检结论类型，体检结论的类型
      conclusionDesc?: string;     // 体检结论描述，体检结论的描述
      rechecks: {
        monthes?: number;          // 间隔月份，复查间隔的月份
        unionName: string;         // 复查项目名称，复查项目的名称
      }[];
    }[];
  }
  ```

### 9.4 获取订单列表

- **接口地址**: `/api/report/health-check/order/list`
- **请求方式**: `POST`
- **功能描述**: 获取体检订单列表
- **请求参数**:
  ```typescript
  {
    code?: string;                 // 订单流水号，订单流水号
    customerName?: string;         // 客户姓名，客户姓名
    customerIdentity?: string;     // 客户证件号码，客户证件号码
    patientId?: string;            // 就诊卡号，就诊卡号
    timePeriodType?: string;       // 时间范围类型：创建时间/完成时间，时间范围类型
    startDateTime?: string;        // 开始时间，开始时间
    endDateTime?: string;          // 结束时间，结束时间
    skipCount?: number;            // 页码，页码
    maxResultCount?: number;       // 每页大小，每页大小
  }
  ```
- **响应数据**:
  ```typescript
  {
    items: {
      id: string;                  // 订单ID，订单的唯一标识符
      tenantId?: string;           // 机构Id，机构的唯一标识
      code: string;                // 订单流水号，订单的流水号
      patientId?: string;          // 就诊卡号，患者的就诊卡号
      customerName: string;        // 客户姓名，客户的姓名
      customerGender: string;      // 客户性别，客户的性别
      customerDob?: string;        // 客户生日，客户的生日
      customerIdentity: {
        idType: string;            // 证件类型，证件的类型
        idNumber: string;          // 证件号码，证件的号码
      };
      contactName?: string;        // 联系人姓名，联系人的姓名
      contactPhone?: string;       // 联系电话，联系人的电话
      contactAddress?: string;     // 联系地址，联系人的地址
      isVIP: boolean;              // 是否VIP，是否为VIP客户
      orderType: string;           // 订单类型：个检、团检，订单的类型
      checkGroupId?: string;       // 团检计划Id，团检计划的唯一标识
      checkGroupName?: string;     // 团检计划名称，团检计划的名称
      companyId?: string;          // 单位Id，单位的唯一标识
      companyName?: string;        // 单位名称，单位的名称
      deptName?: string;           // 部门名称，部门的名称
      pkgId?: string;              // 套餐Id，套餐的唯一标识
      pkgName?: string;            // 套餐名称，套餐的名称
      cost?: number;               // 订单金额，订单的金额
      charge?: number;             // 付款金额，订单的付款金额
      createDateTime: string;      // 创建时间，订单的创建时间
      regDateTime?: string;        // 登记时间，订单的登记时间
      checkDateTime?: string;      // 到检时间，订单的到检时间
      completedDateTime?: string;  // 完成时间，订单的完成时间
      abnormalCount: number;       // 异常数量，阳性分科小结的数量
    }[];
    totalCount: number;            // 总数量，符合条件的订单总数
  }
  ```

### 9.5 获取检查单详情

- **接口地址**: `/api/report/health-check/exam/get`
- **请求方式**: `GET`
- **功能描述**: 获取检查单的详细信息
- **查询参数**:
  - `id`: 检查单ID，要查询的检查单唯一标识
- **响应数据**:
  ```typescript
  {
    id: string;                    // Id，检查单的唯一标识
    tenantId?: string;             // 机构Id，机构的唯一标识
    orderId: string;               // 订单Id，订单的唯一标识
    name: string;                  // 检查名称，检查的名称
    unitType: string;              // 组套类别，组套的类别
    unionId: string;               // 组套id，组套的唯一标识
    reportDateTime?: string;       // 报告时间，报告的生成时间
    reviewDateTime?: string;       // 审核时间，报告的审核时间
    haveReport: boolean;           // 是否有报告，是否已有报告
    results: {
      id: string;                  // Id，结果的唯一标识
      itemName: string;            // 指标名称，指标的名称
      textValue: string;           // 结果值/所见（医技类），结果值或所见
      diagnosis?: string;          // 诊断（医技类），诊断信息
      unit?: string;               // 单位，结果的单位
      refRange?: string;           // 参考范围，参考范围
      hint?: string;               // 提示，提示信息
      resultFlag?: string;         // 值标识，值的标识
      isRisk: boolean;             // 是否阳性，是否为阳性
      sort: number;                // 排序，排序权重
      itemDataType: string;        // 数据类型，数据的类型
    }[];
  }
  ```

### 9.6 下载检查单报告

- **接口地址**: `/api/report/health-check/exam/download-report`
- **请求方式**: `GET`
- **功能描述**: 下载指定的检查单报告
- **查询参数**:
  - `id`: 检查单ID，检查单的唯一标识
- **响应数据**:
  ```typescript
  string // 文件流，返回检查单报告文件流
  ```

### 9.7 查询检查历史记录

- **接口地址**: `/api/report/health-check/exam/history`
- **请求方式**: `POST`
- **功能描述**: 查询检查历史记录
- **请求参数**:
  ```typescript
  {
    customerName: string;          // 客户姓名，客户姓名
    customerIdentity: string;      // 客户证件号码，客户证件号码
    unionId: string;               // 组套ID，组套的唯一标识
  }
  ```
- **响应数据**:
  ```typescript
  {
    items: {
      id: string;                  // Id，检查单的唯一标识
      tenantId?: string;           // 机构Id，机构的唯一标识
      orderId: string;             // 订单Id，订单的唯一标识
      name: string;                // 检查名称，检查的名称
      unitType: string;            // 组套类别，组套的类别
      unionId: string;             // 组套id，组套的唯一标识
      reportDateTime?: string;     // 报告时间，报告的生成时间
      reviewDateTime?: string;     // 审核时间，报告的审核时间
      haveReport: boolean;         // 是否有报告，是否已有报告
      results: {
        id: string;                // Id，结果的唯一标识
        itemName: string;          // 指标名称，指标的名称
        textValue: string;         // 结果值/所见（医技类），结果值或所见
        diagnosis?: string;        // 诊断（医技类），诊断信息
        unit?: string;             // 单位，结果的单位
        refRange?: string;         // 参考范围，参考范围
        hint?: string;             // 提示，提示信息
        resultFlag?: string;       // 值标识，值的标识
        isRisk: boolean;           // 是否阳性，是否为阳性
        sort: number;              // 排序，排序权重
        itemDataType: string;      // 数据类型，数据的类型
      }[];
    }[];
  }
  ```
