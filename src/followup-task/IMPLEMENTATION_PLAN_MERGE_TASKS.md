# 随访任务合并与来源追踪方案实施计划

## 1. 目标
解决同一天内可能存在多种随访任务的问题，将它们合并为一个高优先级任务，同时保留所有触发来源以便统计。

## 2. 核心设计
采用 **主任务 (FollowupTask) + 来源记录 (FollowupTaskSource)** 的 1:N 结构。

*   **FollowupTask**: 最终呈现给客服的任务。类型（`dict_id`）始终取合并过程中最高的优先级。
*   **FollowupTaskSource**: 记录触发该任务的所有规则和类型。

## 3. 实施步骤

### 3.1 数据库层变更
1.  **新建实体 `FollowupTaskSource`**:
    *   `id`: 主键
    *   `task_id`: 关联 `FollowupTask`
    *   `rule_id`: 触发规则ID
    *   `trigger_type`: 触发类型
    *   `task_dict_code`: 任务类型编码
    *   `task_dict_name`: 任务类型名称
    *   `description`: 描述
    *   `create_time`: 创建时间
2.  **更新实体 `FollowupTask`**:
    *   添加 `OneToMany` 关系关联 `FollowupTaskSource`。

### 3.2 服务层改造
1.  **DeduplicationService**:
    *   新增 `findAnyTaskByDate(customerId, start, end)`: 不限类型，查找指定时间段内该客户已存在的任何有效任务。
2.  **RuleExecutorService**:
    *   注入 `FollowupTaskSource` Repository。
    *   修改 `executeRule` 逻辑：
        *   **查找**: 调用 `findAnyTaskByDate`。
        *   **不存在**: 创建新任务 + 记录 Source。
        *   **存在**:
            *   **判定优先级**: 对比 `New.priority` vs `Existing.priority`。
            *   **升级 (New > Existing)**: 更新任务的 `dict_id`, `priority`, `weight_score` 为新类型。
            *   **合并**: 追加 `notes`。
            *   **记录**: 追加一条 `Source` 记录。

### 3.3 模块注册
*   确保新实体在 `FollowupTaskModule` 或相关模块中注册。

## 4. 统计支持
未来统计时：
*   **工作量**: 统计 `FollowupTask` 表。
*   **业务触发量**: 统计 `FollowupTaskSource` 表（如：有多少个“重大阳性”触发，即使它们被合并了）。

## 5. 验证
*   场景1: 触发低优先级 -> 生成任务 A (Low)。
*   场景2: 触发高优先级 -> 任务 A 升级为 (High), Source 增加一条。
*   场景3: 触发低优先级 -> 任务 A 不变 (High), Source 增加一条。
