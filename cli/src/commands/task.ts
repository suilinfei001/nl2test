import { Command } from 'commander';
import chalk from 'chalk';
import TaskFlowAPI, { TaskCreateInput, TaskStatusUpdateInput, CommentCreateInput } from '../api';

const api = new TaskFlowAPI();

export function registerTaskCommands(program: Command): void {
  const task = program
    .command('task')
    .description('Task management commands');

  // task create
  task
    .command('create')
    .description('Create a new task')
    .requiredOption('--title <title>', 'Task title')
    .option('--description <description>', 'Task description')
    .option('--priority <priority>', 'Priority (low, medium, high)', 'medium')
    .option('--assignee <assignee>', 'Assignee username')
    .option('--created-by <username>', 'Creator username', 'system')
    .action(async (options) => {
      try {
        const input: TaskCreateInput = {
          title: options.title,
          description: options.description,
          priority: options.priority as TaskCreateInput['priority'],
          assignee: options.assignee,
          created_by: options.createdBy,
        };
        const task = await api.createTask(input);
        console.log(chalk.green('✓ Task created successfully'));
        console.log(JSON.stringify(task, null, 2));
      } catch (error: any) {
        console.error(chalk.red('✗ Failed to create task:'), error.response?.data?.detail || error.message);
        process.exit(1);
      }
    });

  // task list
  task
    .command('list')
    .description('List tasks with optional filters')
    .option('--status <status>', 'Filter by status (pending, in_progress, completed, cancelled)')
    .option('--assignee <assignee>', 'Filter by assignee')
    .option('--priority <priority>', 'Filter by priority (low, medium, high)')
    .option('--limit <number>', 'Number of results', '50')
    .option('--offset <number>', 'Offset for pagination', '0')
    .action(async (options) => {
      try {
        const params = {
          status: options.status,
          assignee: options.assignee,
          priority: options.priority,
          limit: parseInt(options.limit, 10),
          offset: parseInt(options.offset, 10),
        };
        const result = await api.listTasks(params);
        console.log(chalk.green(`✓ Found ${result.total} task(s)`));
        if (result.tasks.length > 0) {
          console.log(JSON.stringify(result.tasks, null, 2));
        }
      } catch (error: any) {
        console.error(chalk.red('✗ Failed to list tasks:'), error.response?.data?.detail || error.message);
        process.exit(1);
      }
    });

  // task get
  task
    .command('get')
    .description('Get a single task by ID')
    .requiredOption('--id <taskId>', 'Task ID')
    .action(async (options) => {
      try {
        const task = await api.getTask(options.id);
        console.log(JSON.stringify(task, null, 2));
      } catch (error: any) {
        if (error.response?.status === 404) {
          console.error(chalk.red('✗ Task not found'));
        } else {
          console.error(chalk.red('✗ Failed to get task:'), error.response?.data?.detail || error.message);
        }
        process.exit(1);
      }
    });

  // task update-status
  task
    .command('update-status')
    .description('Update task status')
    .requiredOption('--id <taskId>', 'Task ID')
    .requiredOption('--status <status>', 'New status (pending, in_progress, completed, cancelled)')
    .requiredOption('--updated-by <username>', 'User performing the update')
    .action(async (options) => {
      try {
        const input: TaskStatusUpdateInput = {
          status: options.status as TaskStatusUpdateInput['status'],
          updated_by: options.updatedBy,
        };
        const result = await api.updateTaskStatus(options.id, input);
        console.log(chalk.green('✓ Task status updated'));
        console.log(JSON.stringify(result, null, 2));
      } catch (error: any) {
        if (error.response?.status === 404) {
          console.error(chalk.red('✗ Task not found'));
        } else {
          console.error(chalk.red('✗ Failed to update task status:'), error.response?.data?.detail || error.message);
        }
        process.exit(1);
      }
    });

  // task add-comment
  task
    .command('add-comment')
    .description('Add a comment to a task')
    .requiredOption('--id <taskId>', 'Task ID')
    .requiredOption('--author <author>', 'Comment author')
    .requiredOption('--content <content>', 'Comment content')
    .action(async (options) => {
      try {
        const input: CommentCreateInput = {
          author: options.author,
          content: options.content,
        };
        const comment = await api.addComment(options.id, input);
        console.log(chalk.green('✓ Comment added successfully'));
        console.log(JSON.stringify(comment, null, 2));
      } catch (error: any) {
        if (error.response?.status === 404) {
          console.error(chalk.red('✗ Task not found'));
        } else {
          console.error(chalk.red('✗ Failed to add comment:'), error.response?.data?.detail || error.message);
        }
        process.exit(1);
      }
    });
}
