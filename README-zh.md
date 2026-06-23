# TaskFlow CLI

基于 [Harness Engineering](docs/methodology-zh.md) 方法论的任务管理系统示例项目。通过 CLI + Skills 架构，让 AI Agent 能够用自然语言驱动业务流程测试。

## 项目架构

```
nl2test/
├── backend/                  # FastAPI 后端服务
│   ├── main.py               # 应用入口
│   ├── models.py             # 数据模型（Task, TaskComment）
│   ├── schemas.py            # 请求/响应 Schema
│   ├── database.py           # 数据库配置（SQLite）
│   ├── routers/tasks.py      # API 路由（5 个端点）
│   └── requirements.txt
├── cli/                      # CLI 工具（TypeScript）
│   ├── src/
│   │   ├── index.ts          # CLI 入口
│   │   ├── api.ts            # API 客户端
│   │   └── commands/task.ts  # task 子命令
│   └── package.json
├── skills/task/              # Skill 定义（供 AI Agent 读取）
│   ├── SKILL.md              # 主技能文件
│   └── references/           # 命令详细文档
│       ├── commands.md       # 命令映射表
│       └── commands/         # 各命令独立文档
├── tests/test-cases.md       # 自然语言测试用例
├── docs/
│   ├── methodology-zh.md     # 方法论论文
│   ├── deployment.md         # 部署文档
│   └── operations.md         # 操作手册
└── reference/job/            # 参考技能示例
```

## 快速开始

### 1. 启动后端

```bash
cd backend
pip install -r requirements.txt
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000
```

验证：`curl http://localhost:8000/health`

### 2. 安装 CLI

```bash
cd cli
npm install
npm run build
npm link
```

验证：`taskflow task --help`

### 3. 安装 Skills

```bash
cp -r skills/task /root/.trae-cn/builtin_skills/taskflow-task/ # 放在 AI Agent 可见目录，如 `~/.claude/skills/`
```

## CLI 命令

```bash
# 创建任务
taskflow task create --title "任务标题" --created-by admin [--priority high] [--assignee dev1]

# 查询任务列表
taskflow task list [--status pending] [--assignee dev1] [--priority high]

# 查看任务详情（含评论）
taskflow task get --id <task_id>

# 更新任务状态
taskflow task update-status --id <task_id> --status in_progress --updated-by dev1

# 添加评论
taskflow task add-comment --id <task_id> --author dev1 --content "评论内容"
```

## API 端点

| 方法 | 端点 | 说明 |
|---|---|---|
| POST | `/api/tasks` | 创建任务 |
| GET | `/api/tasks` | 获取任务列表（支持筛选） |
| GET | `/api/tasks/{id}` | 获取任务详情及评论 |
| PATCH | `/api/tasks/{id}/status` | 更新任务状态 |
| POST | `/api/tasks/{id}/comments` | 添加评论 |

## 状态流转

```
pending ──→ in_progress ──→ completed
  │              │
  └──→ cancelled ←┘
```

- `pending` → `in_progress`、`cancelled`
- `in_progress` → `completed`、`cancelled`
- `completed`、`cancelled` 为终态，不可回退

## 自然语言测试

Skills 安装后，AI Agent 可直接通过自然语言操作系统。示例：

> "帮我创建一个高优先级任务，标题是'修复登录Bug'，负责人是 developer1"

> "查看所有待处理的高优先级任务"

> "把任务状态改为进行中，操作人是 developer1"

测试用例详见 [tests/test-cases.md](tests/test-cases.md)。

## 文档

- [方法论论文](docs/methodology-zh.md) - 基于 Harness Engineering的AI测试方法论的完整阐述
- [部署文档](docs/deployment.md) - 环境要求、部署步骤、生产配置
- [操作手册](docs/operations.md) - 命令详解、参数说明、常见流程

## 技术栈

| 层 | 技术 |
|---|---|
| 后端 | Python 3.10+ / FastAPI / SQLAlchemy / SQLite |
| CLI | TypeScript / Node.js 16+ / Commander.js |
| Skills | Markdown（SKILL.md 格式） |
