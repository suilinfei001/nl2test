import axios, { AxiosInstance } from 'axios';
import * as dotenv from 'dotenv';

dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:8000';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  assignee?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface TaskComment {
  id: string;
  task_id: string;
  author: string;
  content: string;
  created_at: string;
}

export interface TaskDetail extends Task {
  comments: TaskComment[];
}

export interface TaskListResponse {
  tasks: Task[];
  total: number;
}

export interface TaskCreateInput {
  title: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high';
  assignee?: string;
  created_by: string;
}

export interface TaskStatusUpdateInput {
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  updated_by: string;
}

export interface CommentCreateInput {
  author: string;
  content: string;
}

class TaskFlowAPI {
  private client: AxiosInstance;

  constructor(baseURL: string = API_BASE_URL) {
    this.client = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  async healthCheck(): Promise<{ status: string; service: string }> {
    const response = await this.client.get('/health');
    return response.data;
  }

  async createTask(input: TaskCreateInput): Promise<Task> {
    const response = await this.client.post('/api/tasks', input);
    return response.data;
  }

  async listTasks(params?: {
    status?: string;
    assignee?: string;
    priority?: string;
    limit?: number;
    offset?: number;
  }): Promise<TaskListResponse> {
    const response = await this.client.get('/api/tasks', { params });
    return response.data;
  }

  async getTask(taskId: string): Promise<TaskDetail> {
    const response = await this.client.get(`/api/tasks/${taskId}`);
    return response.data;
  }

  async updateTaskStatus(taskId: string, input: TaskStatusUpdateInput): Promise<{ id: string; status: string; updated_at: string }> {
    const response = await this.client.patch(`/api/tasks/${taskId}/status`, input);
    return response.data;
  }

  async addComment(taskId: string, input: CommentCreateInput): Promise<TaskComment> {
    const response = await this.client.post(`/api/tasks/${taskId}/comments`, input);
    return response.data;
  }
}

export default TaskFlowAPI;
