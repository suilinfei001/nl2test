# TaskFlow CLI

A task management system built on the [Harness Engineering](docs/methodology.md) methodology. Through the CLI + Skills architecture, AI Agents can drive business process testing using natural language.

## Project Structure

```
nl2test/
├── backend/                  # FastAPI backend service
│   ├── main.py               # Application entry point
│   ├── models.py             # Data models (Task, TaskComment)
│   ├── schemas.py            # Request/Response schemas
│   ├── database.py           # Database configuration (SQLite)
│   ├── routers/tasks.py      # API routes (5 endpoints)
│   └── requirements.txt
├── cli/                      # CLI tool (TypeScript)
│   ├── src/
│   │   ├── index.ts          # CLI entry point
│   │   ├── api.ts            # API client
│   │   └── commands/task.ts  # task subcommand
│   └── package.json
├── skills/task/              # Skill definitions (read by AI Agent)
│   ├── SKILL.md              # Main skill file
│   └── references/           # Detailed command documentation
│       ├── commands.md       # Command mapping table
│       └── commands/         # Individual command docs
├── tests/test-cases.md       # Natural language test cases
├── docs/
│   ├── methodology.md         # Methodology paper (English)
│   ├── deployment.md          # Deployment guide
│   ├── operations.md          # Operations manual
│   ├── deployment-zh.md       # 部署文档（中文）
│   └── operations-zh.md      # 操作手册（中文）
└── reference/job/             # Reference skill example
```

## Quick Start

### 1. Start the Backend

```bash
cd backend
pip install -r requirements.txt
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000
```

Verify: `curl http://localhost:8000/health`

### 2. Install the CLI

```bash
cd cli
npm install
npm run build
npm link
```

Verify: `taskflow task --help`

### 3. Install Skills

```bash
cp -r skills/task ~/.trae-cn/builtin_skills/taskflow-task/
```

## CLI Commands

```bash
# Create a task
taskflow task create --title "Task title" --created-by admin [--priority high] [--assignee dev1]

# List tasks
taskflow task list [--status pending] [--assignee dev1] [--priority high]

# Get task details (with comments)
taskflow task get --id <task_id>

# Update task status
taskflow task update-status --id <task_id> --status in_progress --updated-by dev1

# Add a comment
taskflow task add-comment --id <task_id> --author dev1 --content "Comment content"
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | List tasks (with filtering) |
| GET | `/api/tasks/{id}` | Get task details with comments |
| PATCH | `/api/tasks/{id}/status` | Update task status |
| POST | `/api/tasks/{id}/comments` | Add a comment |

## Status Transitions

```
pending ──→ in_progress ──→ completed
  │              │
  └──→ cancelled ←┘
```

- `pending` → `in_progress`, `cancelled`
- `in_progress` → `completed`, `cancelled`
- `completed`, `cancelled` are terminal states, no rollback allowed

## Natural Language Testing

After installing Skills, AI Agents can interact with the system using natural language. Examples:

> "Create a high priority task titled 'Fix login bug', assignee is developer1"

> "Show me all pending high priority tasks"

> "Change the task status to in_progress, operator is developer1"

See [tests/test-cases.md](tests/test-cases.md) for full test cases.

## Documentation

- [Methodology Paper](docs/methodology.md) - Complete Harness Engineering AI testing methodology
- [Deployment Guide](docs/deployment.md) - Environment requirements, deployment steps, production config
- [Operations Manual](docs/operations.md) - Command reference, parameters, common workflows

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.10+ / FastAPI / SQLAlchemy / SQLite |
| CLI | TypeScript / Node.js 16+ / Commander.js |
| Skills | Markdown (SKILL.md format) |
