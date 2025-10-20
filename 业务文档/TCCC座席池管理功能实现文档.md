# TCCC座席池管理功能实现文档

## 功能概述

由于成本原因，TCCC购买的通话座席数有限（只有2个），但实际有更多客服需要通过排班执行电话随访任务。为此实现了座席ID池管理功能，支持座席的自动分配与释放，避免座席资源闲置占用。

## 核心功能

### 1. 座席池管理
- **座席CRUD**：支持座席的添加、编辑、删除操作
- **座席状态管理**：启用/停用座席
- **座席统计**：实时显示总数、可用数、占用数、停用数

### 2. 自动分配与释放
- **自动分配**：用户登录TCCC时，自动从池中分配空闲座席
- **自动释放**：用户挂断电话后，自动释放占用的座席
- **智能调度**：优先分配使用次数少的座席，实现负载均衡
- **超时清理**：定时任务自动清理长时间占用（超过1小时）的座席

### 3. 用户权限控制
- **呼出权限**：控制用户是否可以呼出电话
- **呼入权限**：控制用户是否可以接听电话
- **权限检查**：登录TCCC前验证用户权限

## 数据库设计

### 座席池表（TCCC_Seat_Pool）

| 字段名 | 类型 | 说明 |
|-------|------|------|
| id | INT | 主键ID |
| seat_id | VARCHAR(100) | TCCC座席ID（邮箱格式） |
| seat_name | VARCHAR(100) | 座席名称（便于识别） |
| is_active | TINYINT | 是否启用：1-启用 0-禁用 |
| is_occupied | TINYINT | 是否被占用：1-占用中 0-空闲 |
| occupied_by_user_id | INT | 当前占用该座席的用户ID |
| occupied_at | DATETIME | 占用时间 |
| released_at | DATETIME | 释放时间 |
| last_used_at | DATETIME | 最后使用时间 |
| usage_count | INT | 使用次数统计 |
| notes | TEXT | 备注信息 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

**索引：**
- `idx_seat_id`: seat_id
- `idx_occupied_by_user_id`: occupied_by_user_id
- `idx_is_occupied`: (is_occupied, is_active)

### User表扩展字段

| 字段名 | 类型 | 说明 |
|-------|------|------|
| can_call_out | TINYINT | 是否允许呼出：1-允许 0-不允许 |
| can_receive_call | TINYINT | 是否允许呼入：1-允许 0-不允许 |

## 技术实现

### 后端实现

#### 1. 实体类
- **TcccSeatPool** (`src/tccc/entities/tccc-seat-pool.entity.ts`): 座席池实体
- **User** (`src/user/entities/user.entity.ts`): 用户实体（扩展呼叫权限字段）

#### 2. 服务层
**TcccSeatPoolService** (`src/tccc/tccc-seat-pool.service.ts`)

主要方法：
```typescript
// 为用户分配座席
async allocateSeat(userId: number): Promise<string | null>

// 释放用户占用的座席
async releaseSeat(userId: number): Promise<boolean>

// 根据座席ID释放座席
async releaseSeatBySeatId(seatId: string): Promise<boolean>

// 定时清理长时间占用的座席（每10分钟执行）
@Cron(CronExpression.EVERY_10_MINUTES)
async cleanupStaleSeats(): Promise<void>

// 获取座席统计信息
async getStatistics(): Promise<Statistics>
```

#### 3. 控制器
**TcccSeatPoolController** (`src/tccc/tccc-seat-pool.controller.ts`)

API端点：
- `GET /api/tccc/seat-pool` - 获取所有座席
- `GET /api/tccc/seat-pool/statistics` - 获取统计信息
- `GET /api/tccc/seat-pool/:id` - 获取单个座席
- `POST /api/tccc/seat-pool` - 创建座席
- `PUT /api/tccc/seat-pool/:id` - 更新座席
- `DELETE /api/tccc/seat-pool/:id` - 删除座席
- `POST /api/tccc/seat-pool/release/:id` - 手动释放座席
- `POST /api/tccc/seat-pool/cleanup` - 手动清理长时间占用的座席

**TcccController** (`src/tccc/tccc.controller.ts`)

新增API端点：
- `POST /tccc/release-seat` - 用户挂断时释放座席

#### 4. 登录逻辑集成
**TcccController.loginTCCCInternal()** 修改要点：
1. 检查用户呼出权限（`canCallOut`）
2. 优先从座席池分配座席
3. 如果座席池无可用座席，回退使用用户绑定的座席ID（兼容旧逻辑）
4. 如果都没有，返回"没有可用座席"错误

### 前端实现

#### 1. 座席池管理页面
**文件**: `views/tccc-seat-pool-management.ejs`

**功能特性**：
- 简约美观的界面设计，使用渐变色和卡片布局
- 实时统计卡片（总数、可用、占用、停用）
- 座席列表展示（支持查看、编辑、删除、释放）
- 添加座席模态框
- 编辑座席模态框
- 手动清理长时间占用功能

**路由**: `/tccc-seat-pool-management`

#### 2. 用户管理页面扩展
**文件**: `views/Users.ejs`

**新增内容**：
- 添加用户时设置呼入呼出权限
- 编辑用户时修改呼入呼出权限
- 美观的权限设置卡片（带图标和开关）

### 数据库迁移

#### 迁移文件
1. **1738828800000-CreateTcccSeatPoolTable.ts**: 创建座席池表
2. **1738828900000-AddCallPermissionsToUser.ts**: 为User表添加呼叫权限字段

#### 执行迁移
```bash
npm run typeorm migration:run
```

## 使用流程

### 管理员配置流程
1. 访问座席池管理页面 `/tccc-seat-pool-management`
2. 添加TCCC座席ID到座席池（例如：agent001@qq.com, agent002@qq.com）
3. 配置用户权限：在用户管理页面设置用户的呼出/呼入权限

### 用户使用流程
1. 客服用户登录系统
2. 访问TCCC呼叫工作台
3. 系统自动从座席池分配可用座席
4. 如果没有可用座席，提示"当前没有可用座席，请稍后再试"
5. 完成通话后，点击挂断按钮
6. 系统自动释放座席，供其他用户使用

### 座席自动释放机制
1. **主动释放**：用户点击挂断按钮时调用 `/tccc/release-seat` 接口
2. **定时清理**：每10分钟自动清理超过1小时未释放的座席
3. **手动清理**：管理员可在座席池管理页面手动触发清理任务

## 核心优势

1. **资源优化**：有限的座席资源可以被多个客服轮流使用
2. **自动管理**：座席自动分配和释放，无需人工干预
3. **智能调度**：负载均衡算法确保座席使用均匀
4. **超时保护**：定时任务防止座席长时间闲置占用
5. **权限控制**：细粒度的呼入呼出权限管理
6. **向后兼容**：支持用户绑定座席ID的旧模式
7. **美观界面**：简约现代的管理界面，提升用户体验

## 注意事项

1. **座席数量**：建议座席池中的座席数量略多于同时在线客服数
2. **权限设置**：新建用户默认没有呼出和呼入权限，需要管理员手动开启
3. **座席ID格式**：必须是TCCC平台认可的座席邮箱格式
4. **占用时长**：系统会自动清理超过1小时未释放的座席
5. **删除限制**：正在被占用的座席无法删除
6. **兼容性**：如果用户配置了 `tcccUserId` 字段，在座席池无可用座席时会使用该ID

## 后续优化建议

1. 添加座席使用情况的详细报表和统计
2. 支持座席池的优先级分配策略
3. 添加座席使用历史记录查询
4. 实现座席预留功能（为特定用户预留座席）
5. 添加座席健康检查和自动下线异常座席
6. 支持多租户隔离的座席池管理

## 相关文件清单

### 后端文件
- `src/tccc/entities/tccc-seat-pool.entity.ts` - 座席池实体
- `src/tccc/tccc-seat-pool.service.ts` - 座席池服务
- `src/tccc/tccc-seat-pool.controller.ts` - 座席池控制器
- `src/tccc/dto/create-seat.dto.ts` - 创建座席DTO
- `src/tccc/dto/update-seat.dto.ts` - 更新座席DTO
- `src/tccc/tccc.module.ts` - TCCC模块配置
- `src/tccc/tccc.controller.ts` - TCCC控制器（集成座席池）
- `src/user/entities/user.entity.ts` - 用户实体（扩展）
- `src/user/dto/create-user.dto.ts` - 创建用户DTO（扩展）

### 前端文件
- `views/tccc-seat-pool-management.ejs` - 座席池管理页面
- `views/Users.ejs` - 用户管理页面（扩展）

### 数据库迁移文件
- `migrations/1738828800000-CreateTcccSeatPoolTable.ts`
- `migrations/1738828900000-AddCallPermissionsToUser.ts`

### 路由配置
- `src/web/web.controller.ts` - 添加座席池管理页面路由

## 总结

TCCC座席池管理功能成功解决了有限座席资源与多客服使用需求的矛盾，通过自动化的座席分配、释放和清理机制，确保座席资源得到充分利用。同时，简洁美观的管理界面和细粒度的权限控制，为管理员和客服人员提供了良好的使用体验。

