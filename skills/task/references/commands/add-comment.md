# `taskflow task add-comment`

## 命令摘要

| 项 | 值 |
|---|---|
| CLI | `taskflow task add-comment --id <task-id> --author <username> --content <content>` |
| 方法 | `POST` |
| 路径 | `/api/tasks/{task_id}/comments` |
| 风险 | `写入` |

## 请求参数

| 字段 | CLI 参数 | 类型 | 必填 | 说明 |
|---|---|---|---|---|
| task_id | `--id` | string | 是 | 任务的唯一标识符 |
| author | `--author` | string | 是 | 评论作者的用户名 |
| content | `--content` | string | 是 | 评论的文本内容 |

## 返回结果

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
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "author": "developer1",
  "content": "This task is blocked by the API changes.",
  "created_at": "2024-01-15T11:30:00"
}
```

## 示例

```bash
taskflow task add-comment \
  --id 550e8400-e29b-41d4-a716-446655440000 \
  --author developer1 \
  --content "This task is blocked by the API changes."
```

```bash
taskflow task add-comment \
  --id 550e8400-e29b-41d4-a716-446655440000 \
  --author admin \
  --content "Please prioritize this task."
```
