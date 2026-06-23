---
name: taskflow-task
description: 当用户需要通过 `taskflow task` 管理任务时使用，包括创建任务、查询任务、更新状态和添加评论。
metadata:
  requires:
    bins: ["taskflow"]
  cliHelp: "taskflow task --help"
---

# TaskFlow Task 技能
当任务属于 `taskflow task` 域命令时，使用本技能。

## 适用场景
- 创建新任务并指定优先级、负责人。
- 查询任务列表，按状态、负责人、优先级筛选。
- 查看单个任务详情及其评论。
- 更新任务状态（流转：pending → in_progress → completed / cancelled）。
- 为任务添加评论。
- 评判任务是否按预期完成（LLM as a Judge）。

## 命令分类
只读命令：
- `task list`
- `task get`

写入命令：
- `task create`
- `task update-status`
- `task add-comment`

评判命令：
- `judge task completion`（基于 `task get` 结果进行断言）

## 快速分流
- 创建任务：`task create --title <title> --created-by <username>`
- 查任务列表：`task list`
- 按状态筛选：`task list --status <status>`
- 查任务详情：`task get --id <task-id>`
- 更新状态为进行中：`task update-status --id <task-id> --status in_progress --updated-by <username>`
- 完成任务：`task update-status --id <task-id> --status completed --updated-by <username>`
- 取消任务：`task update-status --id <task-id> --status cancelled --updated-by <username>`
- 添加评论：`task add-comment --id <task-id> --author <username> --content <content>`
- 评判任务：先 `task get --id <task-id>` 获取详情，再对比预期状态

## 关键参数
- 全局连接参数：`--api-base-url`（或环境变量 `API_BASE_URL`，默认 `http://localhost:8000`）
- 任务标识参数：`--id <task-id>`
- 创建参数：`--title`（必填）、`--created-by`（必填）、`--description`、`--priority`、`--assignee`
- 状态更新参数：`--id`（必填）、`--status`（必填）、`--updated-by`（必填）
- 评论参数：`--id`（必填）、`--author`（必填）、`--content`（必填）

## 状态流转规则
- `pending` → `in_progress`：任务开始执行
- `in_progress` → `completed`：任务完成
- `pending` / `in_progress` → `cancelled`：任务取消
- 不允许从 `completed` 或 `cancelled` 回退到其他状态

## 任务状态枚举（status / --status）

| 状态值 | 含义 | 允许的后续状态 |
|---|---|---|
| `pending` | 待处理 | `in_progress`, `cancelled` |
| `in_progress` | 进行中 | `completed`, `cancelled` |
| `completed` | 已完成 | 无（终态） |
| `cancelled` | 已取消 | 无（终态） |

## 优先级枚举（priority / --priority）

| 优先级 | 含义 |
|---|---|
| `low` | 低优先级 |
| `medium` | 中优先级（默认） |
| `high` | 高优先级 |

## 参考
- [命令映射](./references/commands.md)
