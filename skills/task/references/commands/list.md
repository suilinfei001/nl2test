# `taskflow task list`

## 命令摘要

| 项 | 值 |
|---|---|
| CLI | `taskflow task list [filters]` |
| 方法 | `GET` |
| 路径 | `/api/tasks` |
| 风险 | `只读` |

## 请求参数

| 字段 | CLI 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|---|
| status | `--status` | string | 否 | 按状态筛选：`pending`、`in_progress`、`completed`、`cancelled` |
| assignee | `--assignee` | string | 否 | 按负责人用户名筛选 |
| priority | `--priority` | string | 否 | 按优先级筛选：`low`、`medium`、`high` |
| limit | `--limit` | number | 否 | 返回最大数量（默认：50，最大：100） |
| offset | `--offset` | number | 否 | 分页偏移量（默认：0） |

## 返回结果

| 字段 | 类型 | 说明 |
|---|---|---|
| total | number | 符合条件的任务总数 |
| tasks | Task[] | 任务列表 |

### `tasks[]` 核心字段

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string (UUID) | 任务唯一标识 |
| title | string | 任务标题 |
| description | string | 任务描述 |
| status | string | 任务状态 |
| priority | string | 优先级 |
| assignee | string | 负责人 |
| created_by | string | 创建者 |
| created_at | string (ISO 8601) | 创建时间 |
| updated_at | string (ISO 8601) | 更新时间 |

## 返回案例

```json
{
  "tasks": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Implement login feature",
      "description": "Add OAuth2 login support",
      "status": "pending",
      "priority": "high",
      "assignee": "developer1",
      "created_by": "admin",
      "created_at": "2024-01-15T10:30:00",
      "updated_at": "2024-01-15T10:30:00"
    }
  ],
  "total": 1
}
```

## 示例

```bash
taskflow task list
```

```bash
taskflow task list --status pending --assignee developer1
```

```bash
taskflow task list --priority high --limit 10 --offset 0
```
