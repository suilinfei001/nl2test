# TaskFlow 操作手册

## 概述

TaskFlow 是一个基于 Harness Engineering 方法论的任务管理系统。本手册描述如何通过 CLI 和自然语言两种方式操作系统中的 5 个 API。

## 命令总览

| 命令 | 类型 | 用途 |
|---|---|---|
| `taskflow task create` | 写入 | 创建新任务 |
| `taskflow task list` | 只读 | 查询任务列表 |
| `taskflow task get` | 只读 | 查看任务详情及评论 |
| `taskflow task update-status` | 写入 | 更新任务状态 |
| `taskflow task add-comment` | 写入 | 为任务添加评论 |

---

## 1. 创建任务

### CLI 方式

```bash
taskflow task create \
  --title "任务标题" \
  --description "任务详细描述" \
  --priority high \
  --assignee developer1 \
  --created-by admin
```

### 参数说明

| 参数 | 必填 | 说明 |
|---|---|---|
| `--title` | 是 | 任务标题 |
| `--created-by` | 是 | 创建者用户名 |
| `--description` | 否 | 任务详细描述 |
| `--priority` | 否 | 优先级：`low`、`medium`（默认）、`high` |
| `--assignee` | 否 | 负责人用户名 |

### 自然语言方式

> "帮我创建一个高优先级任务，标题是'修复登录Bug'，负责人是 developer1，创建者是 admin"

> "创建一个任务叫'更新文档'，创建者是 techlead"

### 返回示例

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "修复登录Bug",
  "status": "pending",
  "priority": "high",
  "assignee": "developer1",
  "created_by": "admin",
  "created_at": "2024-01-15T10:30:00",
  "updated_at": "2024-01-15T10:30:00"
}
```

---

## 2. 查询任务列表

### CLI 方式

```bash
# 查询所有任务
taskflow task list

# 按状态筛选
taskflow task list --status pending

# 按负责人筛选
taskflow task list --assignee developer1

# 按优先级筛选
taskflow task list --priority high

# 组合筛选 + 分页
taskflow task list --status pending --priority high --limit 10 --offset 0
```

### 参数说明

| 参数 | 必填 | 说明 |
|---|---|---|
| `--status` | 否 | 按状态筛选：`pending`、`in_progress`、`completed`、`cancelled` |
| `--assignee` | 否 | 按负责人用户名筛选 |
| `--priority` | 否 | 按优先级筛选：`low`、`medium`、`high` |
| `--limit` | 否 | 返回最大数量（默认 50，最大 100） |
| `--offset` | 否 | 分页偏移量（默认 0） |

### 自然语言方式

> "查看所有待处理的任务"

> "developer1 负责了哪些高优先级任务？"

### 返回示例

```json
{
  "tasks": [
    {
      "id": "550e8400-...",
      "title": "修复登录Bug",
      "status": "pending",
      "priority": "high",
      "assignee": "developer1"
    }
  ],
  "total": 1
}
```

---

## 3. 查看任务详情

### CLI 方式

```bash
taskflow task get --id <task-id>
```

### 参数说明

| 参数 | 必填 | 说明 |
|---|---|---|
| `--id` | 是 | 任务的唯一标识符（UUID） |

### 自然语言方式

> "查看任务 550e8400-e29b-41d4-a716-446655440000 的详情"

> "刚才创建的那个任务现在什么状态？"

### 返回示例

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "修复登录Bug",
  "status": "in_progress",
  "priority": "high",
  "assignee": "developer1",
  "comments": [
    {
      "id": "660e8400-...",
      "author": "developer1",
      "content": "已开始排查问题",
      "created_at": "2024-01-15T11:00:00"
    }
  ]
}
```

---

## 4. 更新任务状态

### CLI 方式

```bash
# 开始执行
taskflow task update-status --id <task-id> --status in_progress --updated-by developer1

# 完成任务
taskflow task update-status --id <task-id> --status completed --updated-by developer1

# 取消任务
taskflow task update-status --id <task-id> --status cancelled --updated-by admin
```

### 参数说明

| 参数 | 必填 | 说明 |
|---|---|---|
| `--id` | 是 | 任务的唯一标识符 |
| `--status` | 是 | 目标状态：`in_progress`、`completed`、`cancelled` |
| `--updated-by` | 是 | 执行更新操作的用户名 |

### 状态流转规则

```
pending ──→ in_progress ──→ completed
  │              │
  └──→ cancelled ←┘
```

| 当前状态 | 允许的目标状态 |
|---|---|
| `pending` | `in_progress`、`cancelled` |
| `in_progress` | `completed`、`cancelled` |
| `completed` | 无（终态） |
| `cancelled` | 无（终态） |

> 注意：不允许从终态回退，不允许跳过中间状态（如 pending 直接到 completed）。

### 自然语言方式

> "把任务 550e8400 的状态改为进行中，操作人是 developer1"

> "取消那个优化日志的任务，操作人是 admin"

### 错误示例

```bash
# 非法流转：pending → completed（跳过 in_progress）
taskflow task update-status --id <task-id> --status completed --updated-by admin
# 返回错误：Invalid status transition: pending -> completed
```

---

## 5. 添加任务评论

### CLI 方式

```bash
taskflow task add-comment \
  --id <task-id> \
  --author developer1 \
  --content "这条评论的内容"
```

### 参数说明

| 参数 | 必填 | 说明 |
|---|---|---|
| `--id` | 是 | 任务的唯一标识符 |
| `--author` | 是 | 评论作者用户名 |
| `--content` | 是 | 评论内容 |

### 自然语言方式

> "给任务 550e8400 添加一条评论，作者是 developer1，内容是'已开始排查问题'"

> "在数据库迁移那个任务下留言：测试环境已准备就绪，作者是 dba"

### 返回示例

```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "author": "developer1",
  "content": "已开始排查问题",
  "created_at": "2024-01-15T11:00:00"
}
```

---

## 6. 常见操作流程

### 6.1 完整的任务生命周期

```bash
# 1. 创建任务
taskflow task create --title "实现用户注册功能" --created-by techlead --assignee developer1 --priority medium

# 2. 开始执行
taskflow task update-status --id <task-id> --status in_progress --updated-by developer1

# 3. 添加进展评论
taskflow task add-comment --id <task-id> --author developer1 --content "开始开发"

# 4. 完成任务
taskflow task update-status --id <task-id> --status completed --updated-by developer1

# 5. 验证最终状态
taskflow task get --id <task-id>
```

### 6.2 任务取消流程

```bash
# 1. 创建任务
taskflow task create --title "优化日志格式" --created-by admin --priority low

# 2. 取消任务
taskflow task update-status --id <task-id> --status cancelled --updated-by admin

# 3. 验证
taskflow task get --id <task-id>
```

### 6.3 批量查看任务

```bash
# 查看待处理的高优先级任务
taskflow task list --status pending --priority high

# 查看某人的所有进行中任务
taskflow task list --status in_progress --assignee developer1
```

---

## 7. 全局参数

所有命令都支持以下全局参数：

| 参数 | 环境变量 | 默认值 | 说明 |
|---|---|---|---|
| `--api-base-url` | `API_BASE_URL` | `http://localhost:8000` | 后端 API 地址 |

```bash
# 示例：指定远程后端
taskflow task list --api-base-url http://192.168.1.100:8000
```

---

## 8. 错误处理

| 错误信息 | 原因 | 解决方式 |
|---|---|---|
| `Task not found` | 任务 ID 不存在 | 检查 ID 是否正确 |
| `Invalid status transition` | 状态流转不合法 | 参照状态流转规则 |
| `connect ECONNREFUSED` | 后端未启动 | 先启动后端服务 |
| `422 Unprocessable Entity` | 缺少必填参数 | 检查必填参数是否提供 |
