# `taskflow task get`

## 命令摘要

| 项 | 值 |
|---|---|
| CLI | `taskflow task get --id <task-id>` |
| 方法 | `GET` |
| 路径 | `/api/tasks/{task_id}` |
| 风险 | `只读` |

## 请求参数

| 字段 | CLI 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|---|
| task_id | `--id` | string | 是 | 任务的唯一标识符 |

## 返回结果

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
| comments | Comment[] | 评论列表 |

### `comments[]` 字段

| 字段 | 类型 | 说明 |
|---|---|---|
| id | string (UUID) | 评论唯一标识 |
| task_id | string | 关联任务 ID |
| author | string | 评论作者 |
| content | string | 评论内容 |
| created_at | string (ISO 8601) | 创建时间 |

## 返回案例

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Implement login feature",
  "description": "Add OAuth2 login support",
  "status": "in_progress",
  "priority": "high",
  "assignee": "developer1",
  "created_by": "admin",
  "created_at": "2024-01-15T10:30:00",
  "updated_at": "2024-01-15T11:00:00",
  "comments": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "task_id": "550e8400-e29b-41d4-a716-446655440000",
      "author": "developer1",
      "content": "Started working on this task.",
      "created_at": "2024-01-15T11:00:00"
    }
  ]
}
```

## 示例

```bash
taskflow task get --id 550e8400-e29b-41d4-a716-446655440000
```
