# TaskFlow 部署文档

## 环境要求

| 组件 | 最低版本 |
|---|---|
| Python | 3.10+ |
| Node.js | 16.0+ |
| npm | 8.0+ |
| pip | 21.0+ |

## 1. 后端部署

### 1.1 安装依赖

```bash
cd backend
pip install -r requirements.txt
```

依赖列表：
- fastapi==0.109.2
- uvicorn[standard]==0.27.1
- sqlalchemy==2.0.25
- pydantic==2.6.1
- python-dotenv==1.0.1

### 1.2 配置

后端默认使用 SQLite，数据文件自动创建在 `backend/taskflow.db`。如需使用其他数据库，设置环境变量：

```bash
export DATABASE_URL="sqlite:///./taskflow.db"    # 默认
# 或使用 PostgreSQL：
# export DATABASE_URL="postgresql://user:pass@localhost:5432/taskflow"
```

### 1.3 启动服务

```bash
cd backend
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000
```

验证服务是否正常：

```bash
curl http://localhost:8000/health
# 预期返回：{"status":"healthy","service":"taskflow-api"}
```

API 文档访问地址：`http://localhost:8000/docs`

### 1.4 后台运行（生产环境）

```bash
# 使用 nohup
nohup python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 &

# 或使用 systemd（推荐）
# 创建 /etc/systemd/system/taskflow-api.service：
```

systemd 服务示例：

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

## 2. CLI 部署

### 2.1 安装依赖并构建

```bash
cd cli
npm install
npm run build
```

### 2.2 全局链接（开发模式）

```bash
cd cli
npm link
```

验证：

```bash
taskflow --version
taskflow task --help
```

### 2.3 全局安装（生产模式）

```bash
cd cli
npm install
npm run build
npm install -g .
```

### 2.4 配置

CLI 默认连接 `http://localhost:8000`。可通过环境变量或命令行参数修改：

```bash
# 方式1：环境变量
export API_BASE_URL=http://your-server:8000

# 方式2：.env 文件
cp .env.example .env
# 编辑 .env 中的 API_BASE_URL

# 方式3：命令行参数（每个命令都支持）
taskflow task list --api-base-url http://your-server:8000
```

## 3. Skills 部署

Skills 需要安装到 AI Agent 的技能目录中，使 Agent 能够识别和调用 TaskFlow 命令。

### 3.1 安装到 Trae

```bash
# 将 skills 目录拷贝到 Trae 的 builtin_skills 目录
cp -r skills/task /root/.trae-cn/builtin_skills/taskflow-task/
```

### 3.2 验证 Skills 加载

在 Trae 中发送自然语言指令，如"帮我创建一个高优先级任务"，Agent 应能自动调用 `taskflow task create` 命令。

## 4. 数据管理

### 4.1 重置数据库

```bash
# 停止后端服务后删除数据库文件
rm backend/taskflow.db
# 重启服务，数据库会自动重建
```

### 4.2 数据库备份

```bash
# SQLite 直接拷贝文件即可
cp backend/taskflow.db backend/taskflow.db.bak
```

## 5. 完整部署流程（一键脚本）

```bash
#!/bin/bash
set -e

# 1. 后端
cd backend
pip install -r requirements.txt
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
sleep 2

# 2. 验证后端
curl -sf http://localhost:8000/health || { echo "Backend failed to start"; exit 1; }

# 3. CLI
cd ../cli
npm install
npm run build
npm link

# 4. 验证 CLI
taskflow task list || { echo "CLI failed to connect"; exit 1; }

# 5. Skills
mkdir -p /root/.trae-cn/builtin_skills
cp -r ../skills/task /root/.trae-cn/builtin_skills/taskflow-task

echo "=== TaskFlow 部署完成 ==="
echo "后端: http://localhost:8000 (PID: $BACKEND_PID)"
echo "CLI:  taskflow task --help"
echo "Skills: /root/.trae-cn/builtin_skills/taskflow-task/"
```
