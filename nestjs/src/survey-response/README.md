# survey-response 模块说明

## 模块用途
本模块用于提供"经期健康管理系统"中，用户问卷信息的后端只读接口。前端在用户详情页点击"问卷"标签时，通过本接口获取并展示该用户的问卷填写内容。

## 接口说明

### 获取指定用户的问卷信息
- 路由：`GET /survey-response/:userId`
- 参数：
  - `userId`：用户ID（数字，必填）
- 返回：该用户的问卷填写详情（survey_responses 表的所有字段）
- 只读，无需鉴权（如有权限需求请补充）

#### 返回示例
```
{
  "id": 1,
  "user_id": 123,
  "birth_date": "1976-11-13",
  "height": 163,
  "weight": 60,
  "waist": 80,
  "is_menopause": 0,
  "last_period_date": "2024-05-01",
  ... // 其余所有问卷字段
}
```

#### 未找到数据时
```
{
  "statusCode": 404,
  "message": "未找到该用户的问卷信息",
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
- 仅返回 survey_responses 表内容，如需扩展请联系开发者
- 如需联表查询用户基本信息，可在 service 层扩展 