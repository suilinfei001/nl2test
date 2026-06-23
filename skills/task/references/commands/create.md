# `taskflow task create`

## 命令摘要

| 项 | 值 |
|---|---|
| CLI | `taskflow task create --title <title> --created-by <username> [options]` |
| 方法 | `POST` |
| 路径 | `/api/tasks` |
| 风险 | `写入` |

## 请求参数

| 字段 | CLI 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|---|
| title | `--title` | string | 是 | 任务标题 |
| description | `--description` | string | 否 | 任务详细描述 |
| priority | `--priority` | string | 否 | 优先级：`low`、`medium`（默认）、`high` |
| assignee | `--assignee` | string | 否 | 负责人用户名 |
| created_by | `--created-by` | string | 是 | 创建者用户名 |

## 返回结果

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string (UUID) | 任务唯一标识 |
| title | string | 任务标题 |
| description | string | 任务描述 |
| status | string | 初始状态，固定为 `pending` |
| priority | string | 优先级 |
| assignee | string | 负责人 |
| created_by | string | 创建者 |
| created_at | string (ISO 8601) | 创建时间 |
| updated_at | string (ISO 8601) | 更新时间 |

## 返回案例

```json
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
```

## 示例

```bash
taskflow task create \
  --title "Implement login feature" \
  --description "Add OAuth2 login support" \
  --priority high \
  --assignee developer1 \
  --created-by admin
```

```bash
taskflow task create \
  --title "Fix bug #123" \
  --created-by developer1
```
