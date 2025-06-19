# 数据库触发器

本目录包含MySQL数据库触发器定义，用于自动执行特定的数据库操作。

## 触发器文件

- `triggers.sql`: 包含用于Orders表和Customer表的触发器

## 触发器功能

1. `update_customer_status_on_order`: 当在Orders表中插入新记录且满足条件(hospital_id=2, system_id=3, api_id=4)时，自动将相关Customer记录的status字段设置为1。

2. `update_customer_status_on_order_update`: 当更新Orders表中的记录且满足条件(hospital_id=2, system_id=3, api_id=4)时，自动将相关Customer记录的status字段设置为1。

## 使用方法

### 方法一：自动方式（推荐）

当NestJS应用启动时，通过`DbTriggersService`自动检查并创建触发器。该服务已集成到应用程序中，无需手动操作。

### 方法二：手动执行

如需手动创建触发器，可执行以下命令：

```bash
# 使用环境变量中的数据库配置
mysql -h 210.12.11.251 -P 58033 -u root -p'G3nt00567@' check_in_app_beta_c < nestjs/sql/triggers.sql
```

### 验证触发器是否存在

```bash
mysql -h 210.12.11.251 -P 58033 -u root -p'G3nt00567@' -e "SELECT TRIGGER_NAME, EVENT_MANIPULATION, ACTION_STATEMENT FROM information_schema.TRIGGERS WHERE TRIGGER_SCHEMA = 'check_in_app_beta_c';"
```

### 手动删除触发器

```bash
mysql -h 210.12.11.251 -P 58033 -u root -p'G3nt00567@' check_in_app_beta_c -e "DROP TRIGGER IF EXISTS update_customer_status_on_order; DROP TRIGGER IF EXISTS update_customer_status_on_order_update;"
```

## 注意事项

- 触发器会在满足特定条件的情况下自动执行，无需手动干预
- 当数据库结构发生变化时，可能需要更新触发器定义
- 如果遇到权限问题，请确保数据库用户有创建触发器的权限 