# TaskFlow CLI

基于 Harness Engineering 方法论的任务管理系统示例。

## 快速开始

### 后端

```bash
cd backend
pip install -r requirements.txt
python3 -m uvicorn main:app --port 8000
```

### CLI

```bash
cd cli
npm install
npm run build
```

## CLI 命令

```bash
# 创建任务
taskflow task create --title "任务标题" --priority high --created-by admin

# 列出任务
taskflow task list --status pending

# 获取任务详情
taskflow task get --id <task_id>

# 更新任务状态
taskflow task update-status --id <task_id> --status completed --updated-by admin

# 添加评论
taskflow task add-comment --id <task_id> --author admin --content "备注"
```

## API 端点

| 方法 | 端点 | 说明 |
|------|------|------|
| POST | `/api/tasks` | 创建任务 |
| GET | `/api/tasks` | 获取任务列表 |
| GET | `/api/tasks/{id}` | 获取任务详情 |
| PATCH | `/api/tasks/{id}/status` | 更新任务状态 |
| POST | `/api/tasks/{id}/comments` | 添加评论 |

## 发布 CLI

```bash
cd cli
npm publish
```
