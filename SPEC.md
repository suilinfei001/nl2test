# TaskFlow CLI - Harness Engineering 示例项目

## 1. 项目概述

### 项目名称
**TaskFlow CLI** - 任务管理系统 CLI 工具

### 核心功能
基于 Harness Engineering 方法论，将任务管理系统的 API 封装为 CLI 工具和 Skills，使 AI Agent 能够通过自然语言驱动业务流程测试。

### 目标用户
- 开发团队：自动化 API 测试
- QA 团队：用自然语言编写测试用例
- AI Agent：执行结构化的业务操作

## 2. 业务系统设计

### 业务场景：任务管理系统
一个简化但完整的任务管理系统，支持多用户、任务分配、状态流转。

### 数据模型

#### Task (任务)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string (UUID) | 任务唯一标识 |
| title | string | 任务标题 |
| description | string | 任务描述 |
| status | enum | pending / in_progress / completed / cancelled |
| priority | enum | low / medium / high |
| assignee | string | 负责人用户名 |
| created_by | string | 创建者用户名 |
| created_at | datetime | 创建时间 |
| updated_at | datetime | 更新时间 |

#### TaskComment (任务评论)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string (UUID) | 评论唯一标识 |
| task_id | string | 关联任务ID |
| author | string | 评论作者 |
| content | string | 评论内容 |
| created_at | datetime | 创建时间 |

## 3. API 设计 (4-5 个 RESTful API)

### 3.1 创建任务
```
POST /api/tasks
Request: { title, description?, priority?, assignee?, created_by }
Response: { id, title, description, status, priority, assignee, created_by, created_at, updated_at }
```

### 3.2 获取任务列表
```
GET /api/tasks
Query: ?status=&assignee=&priority=&limit=&offset=
Response: { tasks: [...], total: number }
```

### 3.3 获取单个任务
```
GET /api/tasks/{task_id}
Response: { id, title, description, status, priority, assignee, created_by, created_at, updated_at, comments: [...] }
```

### 3.4 更新任务状态
```
PATCH /api/tasks/{task_id}/status
Request: { status, updated_by }
Response: { id, status, updated_at }
```

### 3.5 添加任务评论
```
POST /api/tasks/{task_id}/comments
Request: { author, content }
Response: { id, task_id, author, content, created_at }
```

## 4. CLI SDK 设计

### 命令列表
```bash
taskflow task create --title "任务标题" --description "描述" --priority high --assignee "user1" --created-by "admin"
taskflow task list --status pending --assignee "user1"
taskflow task get --id "task-uuid"
taskflow task update-status --id "task-uuid" --status completed --updated-by "user1"
taskflow task add-comment --id "task-uuid" --author "user1" --content "评论内容"
```

## 5. Skills 定义

### Skill: create_task
- **描述**: 创建一个新任务
- **参数**: title (必填), description (可选), priority (可选), assignee (可选), created_by (必填)
- **返回**: 任务详情对象

### Skill: list_tasks
- **描述**: 获取任务列表，支持按状态、负责人、优先级筛选
- **参数**: status (可选), assignee (可选), priority (可选), limit (可选), offset (可选)
- **返回**: 任务列表和总数

### Skill: get_task
- **描述**: 获取单个任务的详细信息，包括评论
- **参数**: task_id (必填)
- **返回**: 任务详情及评论列表

### Skill: update_task_status
- **描述**: 更新任务状态
- **参数**: task_id (必填), status (必填), updated_by (必填)
- **返回**: 更新后的状态信息

### Skill: add_task_comment
- **描述**: 为任务添加评论
- **参数**: task_id (必填), author (必填), content (必填)
- **返回**: 评论详情

### Skill: judge_task_completion
- **描述**: 判断任务是否完成（LLM as a Judge）
- **参数**: task_id (必填), expected_status (必填), llm_judge_prompt (可选)
- **返回**: 通过/不通过及理由

## 6. 技术栈

- **后端**: Python 3.11+ / FastAPI / SQLAlchemy / SQLite
- **CLI**: TypeScript / Node.js / Commander.js / Axios
- **发布**: npm package

## 7. 项目结构

```
nl2test/
├── SPEC.md
├── backend/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   ├── routers/
│   │   └── tasks.py
│   └── requirements.txt
└── cli/
    ├── package.json
    ├── tsconfig.json
    ├── src/
    │   ├── index.ts
    │   ├── commands/
    │   │   └── task.ts
    │   └── skills/
    │       └── index.ts
    └── skills/
        └── task-flow-skills.json
```

## 8. 验收标准

1. 后端 FastAPI 服务可正常启动，SQLite 数据库自动创建
2. 所有 5 个 API 端点可正常调用并返回正确数据
3. CLI 工具可全局安装并通过 npm 运行
4. CLI 命令与 API 交互正常，数据流转正确
5. Skills JSON 文件格式正确，可被 AI Agent 解析
