# `taskflow task update-status`

## 命令摘要

| 项 | 值 |
|---|---|
| CLI | `taskflow task update-status --id <task-id> --status <status> --updated-by <username>` |
| 方法 | `PATCH` |
| 路径 | `/api/tasks/{task_id}/status` |
| 风险 | `写入` |

## 请求参数

| 字段 | CLI 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|---|
| task_id | `--id` | string | 是 | 任务的唯一标识符 |
| status | `--status` | string | 是 | 新状态：`pending`、`in_progress`、`completed`、`cancelled` |
| updated_by | `--updated-by` | string | 是 | 执行更新操作的用户名 |

## 状态流转约束

| 当前状态 | 允许的目标状态 |
|---|---|
| `pending` | `in_progress`、`cancelled` |
| `in_progress` | `completed`、`cancelled` |
| `completed` | 无（终态） |
| `cancelled` | 无（终态） |

说明：
- 不允许从终态（`completed`、`cancelled`）回退到其他状态。
- 不允许将状态设置为与当前状态相同。

## 返回结果

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string (UUID) | 任务唯一标识 |
| status | string | 更新后的状态 |
| updated_at | string (ISO 8601) | 更新时间 |

## 返回案例

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "updated_at": "2024-01-15T12:00:00"
}
```

## 示例

```bash
taskflow task update-status \
  --id 550e8400-e29b-41d4-a716-446655440000 \
  --status in_progress \
  --updated-by developer1
```

```bash
taskflow task update-status \
  --id 550e8400-e29b-41d4-a716-446655440000 \
  --status completed \
  --updated-by developer1
```

```bash
taskflow task update-status \
  --id 550e8400-e29b-41d4-a716-446655440000 \
  --status cancelled \
  --updated-by admin
```
