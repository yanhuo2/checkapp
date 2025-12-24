# 密码安全策略功能实现文档

## 概述

本次为系统添加了完整的密码安全策略功能，包括弱密码检测、密码复杂度要求以及强制修改密码机制。

## 实现的功能

### 1. 弱密码强制修改

- ✅ 创建弱密码字典表（`weak_password_dict`，使用小写表名）
- ✅ 预置26个常见弱密码
- ✅ 用户登录时自动检测密码是否在弱密码字典中
- ✅ 如使用弱密码，标记用户并强制跳转到修改密码页面
- ✅ 不修改密码无法使用系统

### 2. 系统配置管理-密码策略参数

在系统配置管理中添加了7个密码策略配置项（归类为"安全配置"，避免与现有配置冗余）：

| 配置项 | 说明 | 默认值 | 分类 |
|--------|------|--------|------|
| password_policy_enabled | 启用密码策略 | true | 安全配置 |
| password_min_length | 密码最小长度 | 8 | 安全配置 |
| password_require_uppercase | 需要大写字母 | true | 安全配置 |
| password_require_lowercase | 需要小写字母 | true | 安全配置 |
| password_require_number | 需要数字 | true | 安全配置 |
| password_require_special | 需要特殊字符 | false | 安全配置 |
| weak_password_check_enabled | 启用弱密码检查 | true | 安全配置 |

### 3. 密码策略执行

在以下场景都会执行密码策略验证：

**个人信息修改密码** (`http://localhost:3000/profile`)
- ✅ 显示密码策略要求
- ✅ 实时验证新密码
- ✅ 不符合要求会给出提示
- ✅ 无法提交不合规的密码

**用户管理-修改密码** (`http://localhost:3000/Users`)
- ✅ 创建新用户时验证密码策略
- ✅ 管理员修改用户密码时验证
- ✅ 显示密码策略提示信息
- ✅ **修复报错信息显示问题**：错误提示文本不再被异常遮挡
- ✅ 前后端双重验证

**强制修改密码页面** (`http://localhost:3000/change-password`)
- ✅ 弱密码用户登录后自动跳转
- ✅ 美观的UI界面
- ✅ 清晰的策略说明
- ✅ 实时验证密码输入
- ✅ 修改成功后要求重新登录

## 解决的问题

### 1. 弱密码字典表名改为小写 ✅
- 表名从 `Weak_Password_Dict` 改为 `weak_password_dict`
- 遵循数据库命名规范

### 2. 系统配置分类合并 ✅
- 所有密码策略配置统一归类为"安全配置"
- 避免与现有配置分类冗余

### 3. 修复用户管理密码修改报错显示 ✅
- 在 `public/js/Users.js` 中优化错误提示显示逻辑
- 添加 `style.marginTop = '0.25rem'` 确保错误提示有足够间距
- 错误提示不再被遮挡，清晰可见

## 技术实现

### 数据库变更

1. **弱密码字典表（小写表名）**
```sql
CREATE TABLE weak_password_dict (
  id INT AUTO_INCREMENT PRIMARY KEY,
  password VARCHAR(100) NOT NULL,
  description VARCHAR(200) NULL,
  is_enable TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_password (password)
);
```

2. **User表添加字段**
```sql
ALTER TABLE User 
ADD COLUMN force_change_password TINYINT(1) NOT NULL DEFAULT 0;
```

3. **系统配置（安全配置分类）**
- 在`System_Config`表中添加7个配置项
- 统一使用"安全配置"分类

### 后端核心文件

**密码验证模块** (`src/common/password/`)
- `password-validation.service.ts` - 密码验证服务
- `password.controller.ts` - 密码策略API
- `password.module.ts` - 模块配置

**认证模块修改** (`src/auth/`)
- `auth.service.ts` - 添加弱密码检测、密码验证方法
- `auth.controller.ts` - 添加密码验证和强制修改API
- `auth.module.ts` - 导入PasswordModule
- `auth.entity.ts` - 添加force_change_password字段

**用户模块修改** (`src/user/`)
- `user.service.ts` - 在创建和修改密码时添加策略验证
- `user.module.ts` - 导入PasswordModule

**应用模块**
- `app.module.ts` - 注册PasswordModule

### 前端核心文件

**强制修改密码页面**
- `views/change-password.ejs` - 修改密码页面
- `public/js/change-password.js` - 页面逻辑

**个人信息页面**
- `public/js/profile.js` - 添加密码策略验证

**用户管理页面**
- `public/js/Users.js` - 添加密码策略验证，**修复错误显示问题**

**登录页面**
- `views/login.ejs` - 添加弱密码提示处理

### API接口

**密码策略API** (`/api/password/`)
- `GET /api/password/policy` - 获取密码策略
- `POST /api/password/validate` - 验证密码

**认证API** (`/api/auth/`)
- `POST /api/auth/validate-password` - 验证用户密码
- `POST /api/auth/force-change-password` - 强制修改密码

## 使用说明

### 管理员配置

1. 访问系统配置管理页面 (`http://localhost:3000/system-config/management`)
2. 在"安全配置"分类下可以修改密码策略参数
3. 可以启用/禁用各项策略要求

### 用户体验

**首次登录使用弱密码**
1. 系统检测到弱密码后显示提示
2. 自动跳转到修改密码页面
3. 必须修改密码后才能使用系统

**正常修改密码**
1. 在个人信息页面可以查看密码策略要求
2. 输入新密码时系统会实时验证
3. 不符合要求的密码无法提交
4. **错误提示清晰可见，不会被遮挡**

**管理员重置密码**
1. 创建新用户或修改用户密码时
2. 系统会验证密码是否符合策略
3. **错误提示有足够间距，清晰显示**
4. 提供清晰的错误提示

## 关键改进

### 1. 表名规范化
- 使用小写表名 `weak_password_dict`
- 符合数据库命名最佳实践

### 2. 配置分类优化  
- 统一使用"安全配置"分类
- 避免"安全策略"与"安全配置"冗余

### 3. UI/UX改进
- 修复密码修改报错信息被遮挡问题
- 在错误提示元素上添加 `marginTop` 样式
- 确保错误信息清晰可见，提升用户体验

## 安全特性

1. **密码加密存储** - SHA256哈希
2. **弱密码字典** - 26个常见弱密码
3. **强制修改机制** - 弱密码用户必须修改
4. **策略可配置** - 管理员可调整
5. **前后端双重验证** - 确保安全性
6. **清晰的错误提示** - 用户友好

## 文件清单

### 后端
- `src/common/password/password-validation.service.ts` ⭐ 新建
- `src/common/password/password.controller.ts` ⭐ 新建
- `src/common/password/password.module.ts` ⭐ 新建
- `src/auth/auth.service.ts` ✏️ 修改
- `src/auth/auth.controller.ts` ✏️ 修改
- `src/auth/auth.module.ts` ✏️ 修改
- `src/auth/entities/auth.entity.ts` ✏️ 修改
- `src/user/user.service.ts` ✏️ 修改
- `src/user/user.module.ts` ✏️ 修改
- `src/web/web.controller.ts` ✏️ 修改
- `src/app.module.ts` ✏️ 修改

### 前端
- `views/change-password.ejs` ⭐ 新建
- `public/js/change-password.js` ⭐ 新建
- `views/login.ejs` ✏️ 修改
- `public/js/profile.js` ✏️ 修改
- `public/js/Users.js` ✏️ 修改（**修复报错显示问题**）

### 数据库
- 创建 `weak_password_dict` 表（小写表名）
- User表添加 `force_change_password` 字段
- System_Config表添加7个配置（安全配置分类）

## 测试建议

1. ✅ 使用弱密码（如"123456"）登录，验证强制修改流程
2. ✅ 在个人信息页面测试密码策略验证
3. ✅ 在用户管理页面测试创建用户和重置密码
4. ✅ **验证错误提示是否清晰可见，不被遮挡**
5. ✅ 在系统配置中修改策略参数，验证即时生效
6. ✅ 测试不同密码策略组合的验证结果

## 完成状态

- ✅ 弱密码字典表名改为小写
- ✅ 系统配置分类合并为"安全配置"
- ✅ 修复用户管理密码修改报错显示问题
- ✅ 完整的密码安全策略功能
- ✅ 前后端双重验证
- ✅ 清晰的用户提示和错误信息

## 启动说明

**请重启服务器**使所有更改生效！

```bash
# 重启服务器
npm run start:dev
```

系统现在具备完善的密码安全机制，可以有效防止弱密码带来的安全风险！
