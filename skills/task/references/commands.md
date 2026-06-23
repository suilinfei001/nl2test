# Task 命令映射

## 先区分只读/写入/评判
| 类型 | 命令 |
|---|---|
| `只读` | `task list`、`task get` |
| `写入` | `task create`、`task update-status`、`task add-comment` |
| `评判` | 基于 `task get` 结果进行断言 |

## 意图到命令
| 规范路径 | 常见意图 | 推荐命令 | 关键要求 | 单命令文档 |
|---|---|---|---|---|
| `task/create` | 创建新任务 | `taskflow task create --title <title> --created-by <username> [options]` | 必填 `--title`、`--created-by` | [create.md](./commands/create.md) |
| `task/list` | 查询任务列表 | `taskflow task list [filters]` | 支持分页和筛选 | [list.md](./commands/list.md) |
| `task/get` | 查看任务详情 | `taskflow task get --id <task-id>` | 必填 `--id` | [get.md](./commands/get.md) |
| `task/update-status` | 更新任务状态 | `taskflow task update-status --id <task-id> --status <status> --updated-by <username>` | 必填 `--id`、`--status`、`--updated-by` | [update-status.md](./commands/update-status.md) |
| `task/add-comment` | 添加任务评论 | `taskflow task add-comment --id <task-id> --author <username> --content <content>` | 必填 `--id`、`--author`、`--content` | [add-comment.md](./commands/add-comment.md) |
| `task/judge` | 评判任务是否完成 | 先 `task get --id <task-id>` 获取详情，再对比预期状态 | 需要预期状态 | 见 SKILL.md 评判说明 |
