# survey-response 后端接口模块说明

## 模块用途
本模块用于提供"经期健康管理系统"中，用户问卷信息的后端只读接口。前端在用户详情页点击"问卷"标签时，通过本接口获取并展示该用户的问卷填写内容。

## 接口说明

### 获取指定用户的问卷信息
- 路由：`GET /survey-response/:customerId`
- 参数：
  - `customerId`：客户ID（数字，必填，来自customer表）
- 返回：包含问卷题目和用户回答的完整数据
- 只读，无需鉴权（如有权限需求请补充）

#### 数据查询流程
1. 根据customerId查询customer表获取手机号
2. 通过手机号在survey_users表中查找对应用户
3. 根据survey_users.id查询survey_responses表获取问卷答案
4. 获取问卷题目模板
5. 合并问卷题目和用户回答，返回完整数据

#### 返回示例
```json
{
  "userInfo": {
    "name": "张三",
    "phone": "13800138000"
  },
  "questions": {
    "basicInfo": [
      { "id": "birth_date", "title": "出生日期", "type": "date" },
      { "id": "height", "title": "身高(cm)", "type": "number" },
      // 更多题目...
    ],
    "menstrualInfo": [
      // 月经相关题目...
    ],
    "kuppermanScore": [
      // Kupperman评分题目...
    ],
    // 更多题目分类...
  },
  "answers": {
    "id": 1,
    "user_id": 123,
    "birth_date": "1976-11-13",
    "height": 163,
    "weight": 60,
    // 更多回答...
  }
}
```

#### 错误返回示例
```json
{
  "statusCode": 404,
  "message": "未找到客户信息",
  "error": "Not Found"
}
```

## 代码结构
- `survey-response.controller.ts`：接口路由控制器
- `survey-response.service.ts`：业务逻辑与数据库查询
- `entities/survey-response.entity.ts`：TypeORM 实体，映射 survey_responses 表
- `survey-response.module.ts`：模块注册

## 注意事项
- 本接口只读，不支持编辑、删除等操作
- 接口使用客户ID作为参数，而不是问卷用户ID
- 数据映射路径：Customer.id -> Customer.phone -> survey_users.phone -> survey_responses
- 问卷题目结构由后端固定提供，前端根据题目结构和用户回答进行展示
- 如需调整问卷题目结构，请修改service中的getQuestionsTemplate方法
- 布尔值字段在数据库中存储为0/1，接口直接返回原始值，由前端负责展示为"是"/"否" 