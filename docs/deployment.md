# TaskFlow Deployment Guide

## Environment Requirements

| Component | Minimum Version |
|---|---|
| Python | 3.10+ |
| Node.js | 16.0+ |
| npm | 8.0+ |
| pip | 21.0+ |

## 1. Backend Deployment

### 1.1 Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

Dependencies:
- fastapi==0.109.2
- uvicorn[standard]==0.27.1
- sqlalchemy==2.0.25
- pydantic==2.6.1
- python-dotenv==1.0.1

### 1.2 Configuration

The backend uses SQLite by default, with the database file auto-created at `backend/taskflow.db`. To use a different database, set the environment variable:

```bash
export DATABASE_URL="sqlite:///./taskflow.db"    # default
# or PostgreSQL:
# export DATABASE_URL="postgresql://user:pass@localhost:5432/taskflow"
```

### 1.3 Start the Service

```bash
cd backend
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000
```

Verify:

```bash
curl http://localhost:8000/health
# Expected: {"status":"healthy","service":"taskflow-api"}
```

API docs available at: `http://localhost:8000/docs`

### 1.4 Background Running (Production)

```bash
# Using nohup
nohup python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 &

# Or use systemd (recommended)
# Create /etc/systemd/system/taskflow-api.service:
```

systemd service example:

```ini
[Unit]
Description=TaskFlow API
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/path/to/nl2test/backend
ExecStart=/usr/bin/python3 -m uvicorn main:app --host 0.0.0.0 --port 8000
Restart=always
Environment=DATABASE_URL=sqlite:///./taskflow.db

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl enable taskflow-api
sudo systemctl start taskflow-api
```

## 2. CLI Deployment

### 2.1 Install Dependencies and Build

```bash
cd cli
npm install
npm run build
```

### 2.2 Global Link (Development Mode)

```bash
cd cli
npm link
```

Verify:

```bash
taskflow --version
taskflow task --help
```

### 2.3 Global Install (Production Mode)

```bash
cd cli
npm install
npm run build
npm install -g .
```

### 2.4 Configuration

The CLI connects to `http://localhost:8000` by default. Override via environment variable or command-line argument:

```bash
# Method 1: environment variable
export API_BASE_URL=http://your-server:8000

# Method 2: .env file
cp .env.example .env
# Edit API_BASE_URL in .env

# Method 3: command-line argument (supported by all commands)
taskflow task list --api-base-url http://your-server:8000
```

## 3. Skills Deployment

Skills must be installed into the AI Agent's skills directory for the Agent to recognize and invoke TaskFlow commands.

### 3.1 Install for Trae

```bash
cp -r skills/task ~/.trae-cn/builtin_skills/taskflow-task/
```

### 3.2 Verify Skills Loading

Send a natural language instruction in Trae, such as "Create a high priority task", and the Agent should automatically invoke `taskflow task create`.

## 4. Data Management

### 4.1 Reset the Database

```bash
# Stop the backend, then delete the database file
rm backend/taskflow.db
# Restart the service and the database will be auto-recreated
```

### 4.2 Database Backup

```bash
# SQLite - just copy the file
cp backend/taskflow.db backend/taskflow.db.bak
```

## 5. Full Deployment Script

```bash
#!/bin/bash
set -e

# 1. Backend
cd backend
pip install -r requirements.txt
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
sleep 2

# 2. Verify backend
curl -sf http://localhost:8000/health || { echo "Backend failed to start"; exit 1; }

# 3. CLI
cd ../cli
npm install
npm run build
npm link

# 4. Verify CLI
taskflow task list || { echo "CLI failed to connect"; exit 1; }

# 5. Skills
mkdir -p ~/.trae-cn/builtin_skills
cp -r ../skills/task ~/.trae-cn/builtin_skills/taskflow-task

echo "=== TaskFlow Deployment Complete ==="
echo "Backend: http://localhost:8000 (PID: $BACKEND_PID)"
echo "CLI:     taskflow task --help"
echo "Skills:  ~/.trae-cn/builtin_skills/taskflow-task/"
```
