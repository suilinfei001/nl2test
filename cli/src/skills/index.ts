import TaskFlowAPI from '../api';

/**
 * TaskFlow Skills for AI Agents
 * These skills provide a structured interface for AI agents to interact with the TaskFlow system.
 * Each skill wraps a CLI command and provides detailed descriptions for AI consumption.
 */

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:8000';
const api = new TaskFlowAPI(BASE_URL);

export interface SkillDefinition {
  name: string;
  description: string;
  parameters: {
    name: string;
    type: string;
    description: string;
    required: boolean;
  }[];
  handler: (params: Record<string, any>) => Promise<any>;
  example?: string;
}

export const skills: Record<string, SkillDefinition> = {
  /**
   * Create a new task in the system
   */
  create_task: {
    name: 'create_task',
    description: 'Creates a new task in the TaskFlow system. The task is created with a default status of "pending" unless otherwise specified.',
    parameters: [
      { name: 'title', type: 'string', description: 'The task title (required)', required: true },
      { name: 'description', type: 'string', description: 'Detailed description of the task', required: false },
      { name: 'priority', type: 'string', description: 'Task priority: low, medium, or high (default: medium)', required: false },
      { name: 'assignee', type: 'string', description: 'Username of the person assigned to this task', required: false },
      { name: 'created_by', type: 'string', description: 'Username of the person creating this task (required)', required: true },
    ],
    handler: async (params) => {
      return await api.createTask({
        title: params.title,
        description: params.description,
        priority: params.priority,
        assignee: params.assignee,
        created_by: params.created_by,
      });
    },
    example: 'create_task({ title: "Implement login feature", priority: "high", created_by: "developer1" })',
  },

  /**
   * List tasks with optional filters
   */
  list_tasks: {
    name: 'list_tasks',
    description: 'Retrieves a list of tasks with optional filters for status, assignee, and priority. Supports pagination.',
    parameters: [
      { name: 'status', type: 'string', description: 'Filter by status: pending, in_progress, completed, or cancelled', required: false },
      { name: 'assignee', type: 'string', description: 'Filter by assignee username', required: false },
      { name: 'priority', type: 'string', description: 'Filter by priority: low, medium, or high', required: false },
      { name: 'limit', type: 'number', description: 'Maximum number of tasks to return (default: 50, max: 100)', required: false },
      { name: 'offset', type: 'number', description: 'Number of tasks to skip for pagination (default: 0)', required: false },
    ],
    handler: async (params) => {
      return await api.listTasks({
        status: params.status,
        assignee: params.assignee,
        priority: params.priority,
        limit: params.limit,
        offset: params.offset,
      });
    },
    example: 'list_tasks({ status: "pending", assignee: "user1" })',
  },

  /**
   * Get a single task with full details
   */
  get_task: {
    name: 'get_task',
    description: 'Retrieves detailed information about a specific task, including all its comments.',
    parameters: [
      { name: 'task_id', type: 'string', description: 'The unique identifier of the task (required)', required: true },
    ],
    handler: async (params) => {
      return await api.getTask(params.task_id);
    },
    example: 'get_task({ task_id: "550e8400-e29b-41d4-a716-446655440000" })',
  },

  /**
   * Update the status of a task
   */
  update_task_status: {
    name: 'update_task_status',
    description: 'Updates the status of an existing task. Common status transitions include: pending → in_progress, in_progress → completed.',
    parameters: [
      { name: 'task_id', type: 'string', description: 'The unique identifier of the task (required)', required: true },
      { name: 'status', type: 'string', description: 'New status: pending, in_progress, completed, or cancelled (required)', required: true },
      { name: 'updated_by', type: 'string', description: 'Username of the person making this update (required)', required: true },
    ],
    handler: async (params) => {
      return await api.updateTaskStatus(params.task_id, {
        status: params.status,
        updated_by: params.updated_by,
      });
    },
    example: 'update_task_status({ task_id: "550e8400-e29b-41d4-a716-446655440000", status: "completed", updated_by: "developer1" })',
  },

  /**
   * Add a comment to a task
   */
  add_task_comment: {
    name: 'add_task_comment',
    description: 'Adds a comment to an existing task. Comments are useful for discussion, notes, or tracking progress updates.',
    parameters: [
      { name: 'task_id', type: 'string', description: 'The unique identifier of the task (required)', required: true },
      { name: 'author', type: 'string', description: 'Username of the comment author (required)', required: true },
      { name: 'content', type: 'string', description: 'The comment text content (required)', required: true },
    ],
    handler: async (params) => {
      return await api.addComment(params.task_id, {
        author: params.author,
        content: params.content,
      });
    },
    example: 'add_task_comment({ task_id: "550e8400-e29b-41d4-a716-446655440000", author: "user1", content: "This task is blocked by the API changes." })',
  },

  /**
   * Judge task completion status using LLM
   */
  judge_task_completion: {
    name: 'judge_task_completion',
    description: 'Evaluates whether a task has been completed successfully based on its current status and optional semantic criteria.',
    parameters: [
      { name: 'task_id', type: 'string', description: 'The unique identifier of the task to evaluate (required)', required: true },
      { name: 'expected_status', type: 'string', description: 'Expected status: pending, in_progress, completed, or cancelled (required)', required: true },
      { name: 'llm_judge_prompt', type: 'string', description: 'Optional additional criteria for evaluation', required: false },
    ],
    handler: async (params) => {
      const task = await api.getTask(params.task_id);
      const passed = task.status === params.expected_status;
      return {
        task_id: params.task_id,
        expected_status: params.expected_status,
        actual_status: task.status,
        passed,
        reason: passed
          ? `Task status "${task.status}" matches expected "${params.expected_status}"`
          : `Task status "${task.status}" does not match expected "${params.expected_status}"`,
      };
    },
    example: 'judge_task_completion({ task_id: "550e8400-e29b-41d4-a716-446655440000", expected_status: "completed" })',
  },
};

export default skills;
