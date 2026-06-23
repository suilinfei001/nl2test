# TaskFlow Operations Manual

## Overview

TaskFlow is a task management system built on the Harness Engineering methodology. This manual describes how to interact with all 5 APIs via both CLI and natural language.

## Command Overview

| Command | Type | Purpose |
|---|---|---|
| `taskflow task create` | Write | Create a new task |
| `taskflow task list` | Read | Query task list |
| `taskflow task get` | Read | View task details with comments |
| `taskflow task update-status` | Write | Update task status |
| `taskflow task add-comment` | Write | Add a comment to a task |

---

## 1. Create a Task

### CLI

```bash
taskflow task create \
  --title "Task title" \
  --description "Detailed task description" \
  --priority high \
  --assignee developer1 \
  --created-by admin
```

### Parameters

| Parameter | Required | Description |
|---|---|---|
| `--title` | Yes | Task title |
| `--created-by` | Yes | Creator username |
| `--description` | No | Detailed description |
| `--priority` | No | Priority: `low`, `medium` (default), `high` |
| `--assignee` | No | Assignee username |

### Natural Language

> "Create a high priority task titled 'Fix login bug', assignee is developer1, creator is admin"

> "Create a task called 'Update docs', creator is techlead"

### Response Example

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Fix login bug",
  "status": "pending",
  "priority": "high",
  "assignee": "developer1",
  "created_by": "admin",
  "created_at": "2024-01-15T10:30:00",
  "updated_at": "2024-01-15T10:30:00"
}
```

---

## 2. List Tasks

### CLI

```bash
# List all tasks
taskflow task list

# Filter by status
taskflow task list --status pending

# Filter by assignee
taskflow task list --assignee developer1

# Filter by priority
taskflow task list --priority high

# Combined filters + pagination
taskflow task list --status pending --priority high --limit 10 --offset 0
```

### Parameters

| Parameter | Required | Description |
|---|---|---|
| `--status` | No | Filter by status: `pending`, `in_progress`, `completed`, `cancelled` |
| `--assignee` | No | Filter by assignee username |
| `--priority` | No | Filter by priority: `low`, `medium`, `high` |
| `--limit` | No | Max results (default 50, max 100) |
| `--offset` | No | Pagination offset (default 0) |

### Natural Language

> "Show me all pending tasks"

> "What high priority tasks is developer1 assigned to?"

### Response Example

```json
{
  "tasks": [
    {
      "id": "550e8400-...",
      "title": "Fix login bug",
      "status": "pending",
      "priority": "high",
      "assignee": "developer1"
    }
  ],
  "total": 1
}
```

---

## 3. Get Task Details

### CLI

```bash
taskflow task get --id <task-id>
```

### Parameters

| Parameter | Required | Description |
|---|---|---|
| `--id` | Yes | Task unique identifier (UUID) |

### Natural Language

> "Show details for task 550e8400-e29b-41d4-a716-446655440000"

> "What's the status of the task I just created?"

### Response Example

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Fix login bug",
  "status": "in_progress",
  "priority": "high",
  "assignee": "developer1",
  "comments": [
    {
      "id": "660e8400-...",
      "author": "developer1",
      "content": "Started investigating the issue",
      "created_at": "2024-01-15T11:00:00"
    }
  ]
}
```

---

## 4. Update Task Status

### CLI

```bash
# Start work
taskflow task update-status --id <task-id> --status in_progress --updated-by developer1

# Complete
taskflow task update-status --id <task-id> --status completed --updated-by developer1

# Cancel
taskflow task update-status --id <task-id> --status cancelled --updated-by admin
```

### Parameters

| Parameter | Required | Description |
|---|---|---|
| `--id` | Yes | Task unique identifier |
| `--status` | Yes | Target status: `in_progress`, `completed`, `cancelled` |
| `--updated-by` | Yes | Username performing the update |

### Status Transition Rules

```
pending ──→ in_progress ──→ completed
  │              │
  └──→ cancelled ←┘
```

| Current Status | Allowed Target States |
|---|---|
| `pending` | `in_progress`, `cancelled` |
| `in_progress` | `completed`, `cancelled` |
| `completed` | None (terminal) |
| `cancelled` | None (terminal) |

> Note: No rollback from terminal states, no skipping intermediate states (e.g., pending → completed).

### Natural Language

> "Change task 550e8400 status to in_progress, operator is developer1"

> "Cancel the log optimization task, operator is admin"

### Error Example

```bash
# Invalid transition: pending → completed (skipping in_progress)
taskflow task update-status --id <task-id> --status completed --updated-by admin
# Returns: Invalid status transition: pending -> completed
```

---

## 5. Add a Comment

### CLI

```bash
taskflow task add-comment \
  --id <task-id> \
  --author developer1 \
  --content "Comment content here"
```

### Parameters

| Parameter | Required | Description |
|---|---|---|
| `--id` | Yes | Task unique identifier |
| `--author` | Yes | Comment author username |
| `--content` | Yes | Comment content |

### Natural Language

> "Add a comment to task 550e8400, author is developer1, content is 'Started investigating'"

> "Leave a comment on the database migration task: 'Test environment is ready', author is dba"

### Response Example

```json
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "author": "developer1",
  "content": "Started investigating",
  "created_at": "2024-01-15T11:00:00"
}
```

---

## 6. Common Workflows

### 6.1 Full Task Lifecycle

```bash
# 1. Create task
taskflow task create --title "Implement user registration" --created-by techlead --assignee developer1 --priority medium

# 2. Start work
taskflow task update-status --id <task-id> --status in_progress --updated-by developer1

# 3. Add progress comment
taskflow task add-comment --id <task-id> --author developer1 --content "Started development"

# 4. Complete
taskflow task update-status --id <task-id> --status completed --updated-by developer1

# 5. Verify final state
taskflow task get --id <task-id>
```

### 6.2 Task Cancellation

```bash
# 1. Create task
taskflow task create --title "Optimize log format" --created-by admin --priority low

# 2. Cancel
taskflow task update-status --id <task-id> --status cancelled --updated-by admin

# 3. Verify
taskflow task get --id <task-id>
```

### 6.3 Batch Query

```bash
# View pending high priority tasks
taskflow task list --status pending --priority high

# View all in-progress tasks for a specific person
taskflow task list --status in_progress --assignee developer1
```

---

## 7. Global Parameters

All commands support the following global parameter:

| Parameter | Environment Variable | Default | Description |
|---|---|---|---|
| `--api-base-url` | `API_BASE_URL` | `http://localhost:8000` | Backend API URL |

```bash
# Example: specify remote backend
taskflow task list --api-base-url http://192.168.1.100:8000
```

---

## 8. Error Handling

| Error Message | Cause | Resolution |
|---|---|---|
| `Task not found` | Task ID does not exist | Verify the ID is correct |
| `Invalid status transition` | Illegal status transition | Follow the status transition rules |
| `connect ECONNREFUSED` | Backend not running | Start the backend service first |
| `422 Unprocessable Entity` | Required parameter missing | Check all required parameters are provided |
