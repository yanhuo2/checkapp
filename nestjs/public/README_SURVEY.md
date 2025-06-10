# 问卷查看功能说明文档

## 功能概述

本功能实现了在用户编辑建议页面中，点击"问卷"标签后展示用户填写的问卷内容。问卷数据从后端获取，前端负责展示，整个流程为只读模式，不支持编辑功能。

## 技术实现

### 后端接口

1. **接口路径**: `GET /survey-response/:customerId`
2. **参数**: `customerId` - 客户ID（直接使用customer表的ID）
3. **返回**: 包含问卷题目和用户回答的完整数据
4. **错误处理**: 未找到数据时返回404状态码

### 数据查询流程

1. 通过customer.id查询用户手机号
2. 使用手机号查询survey_users表对应记录
3. 通过survey_users.id查询问卷回答
4. 合并问卷题目结构和用户回答，返回完整数据

### 前端实现

1. **标签添加**: 在体检记录、咨询记录之间添加"问卷"标签
2. **数据加载**: 点击标签时使用当前页面的customerId调用后端接口
3. **展示模式**: 根据题目结构展示问题和答案
4. **错误处理**: 未找到数据时显示"该用户未填写问卷"提示

## 文件结构

### 后端文件

- `src/survey-response/survey-response.module.ts`: 模块注册文件
- `src/survey-response/survey-response.controller.ts`: 控制器，定义API路由
- `src/survey-response/survey-response.service.ts`: 服务层，实现数据查询和题目结构
- `src/survey-response/entities/survey-response.entity.ts`: 实体定义，映射数据库表

### 前端文件

- `public/js/AdviceEdit_Survey.js`: 前端JavaScript实现
- `public/css/MedicalRecords.css`: 包含问卷样式的CSS文件

## 使用说明

1. 进入用户的编辑建议页面
2. 点击上方标签栏中的"问卷"标签
3. 系统会自动加载并显示该用户填写的问卷内容，包括问题和答案
4. 如用户未填写问卷，会显示相应提示

## 数据结构说明

### 后端返回数据结构

```javascript
{
  // 用户基本信息
  "userInfo": {
    "name": "张三",
    "phone": "13800138000"
  },
  
  // 问卷题目结构
  "questions": {
    "basicInfo": [
      { "id": "birth_date", "title": "出生日期", "type": "date" },
      // 更多题目...
    ],
    "menstrualInfo": [
      // 月经相关题目...
    ],
    // 更多分类...
  },
  
  // 用户回答
  "answers": {
    "id": 1,
    "user_id": 123,
    "birth_date": "1976-11-13",
    // 更多回答...
  }
}
```

## 注意事项

1. 问卷查看功能是只读的，不支持编辑或删除操作
2. 接口使用客户ID直接调用，不再需要处理用户ID映射
3. 前端负责将问题和答案配对显示，题目结构由后端提供
4. 所有字段都做了空值处理，未填写的字段会显示"未填写"
5. 布尔值字段（如是否绝经）会显示为"是"或"否"

## 开发者

- 开发日期: 2024年6月11日
- 版本: v1.1
- 更新: 调整接口参数为customerId，增加问卷题目结构 