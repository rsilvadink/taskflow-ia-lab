import type {
  CreateTaskInput,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskInput
} from '@taskflow/shared';
import { AppError } from '../errors/appError';
import { tasksRepository, type TasksRepository } from '../repositories/tasksRepository';
import { tasksCache, type TasksCache } from './tasksCache';

const TASK_STATUSES: readonly TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
const TASK_PRIORITIES: readonly TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH'];
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface TasksServiceDependencies {
  repository: TasksRepository;
  cache: TasksCache;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string' && TASK_STATUSES.includes(value as TaskStatus);
}

function isTaskPriority(value: unknown): value is TaskPriority {
  return typeof value === 'string' && TASK_PRIORITIES.includes(value as TaskPriority);
}

function normalizeOptionalString(value: unknown, field: string): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new AppError(400, `${field} must be a string`);
  }

  return value.trim();
}

function validateTaskId(id: string): void {
  if (!uuidPattern.test(id)) {
    throw new AppError(400, 'Invalid task id');
  }
}

export function validateCreateTaskInput(payload: unknown): Required<CreateTaskInput> {
  if (!isRecord(payload)) {
    throw new AppError(400, 'Payload must be an object');
  }

  const title = normalizeOptionalString(payload.title, 'title');

  if (!title) {
    throw new AppError(400, 'title is required');
  }

  const author = normalizeOptionalString(payload.author, 'author');

  if (!author) {
    throw new AppError(400, 'author is required');
  }

  const description = normalizeOptionalString(payload.description, 'description') ?? '';

  if (payload.status !== undefined && !isTaskStatus(payload.status)) {
    throw new AppError(400, 'status must be TODO, IN_PROGRESS or DONE');
  }

  if (payload.priority !== undefined && !isTaskPriority(payload.priority)) {
    throw new AppError(400, 'priority must be LOW, MEDIUM or HIGH');
  }

  return {
    title,
    author,
    description,
    status: payload.status ?? 'TODO',
    priority: payload.priority ?? 'MEDIUM'
  };
}

export function validateUpdateTaskInput(payload: unknown): UpdateTaskInput {
  if (!isRecord(payload)) {
    throw new AppError(400, 'Payload must be an object');
  }

  const input: UpdateTaskInput = {};

  if (payload.title !== undefined) {
    const title = normalizeOptionalString(payload.title, 'title');

    if (!title) {
      throw new AppError(400, 'title cannot be empty');
    }

    input.title = title;
  }

  if (payload.author !== undefined) {
    const author = normalizeOptionalString(payload.author, 'author');

    if (!author) {
      throw new AppError(400, 'author cannot be empty');
    }

    input.author = author;
  }

  if (payload.description !== undefined) {
    input.description = normalizeOptionalString(payload.description, 'description') ?? '';
  }

  if (payload.status !== undefined) {
    if (!isTaskStatus(payload.status)) {
      throw new AppError(400, 'status must be TODO, IN_PROGRESS or DONE');
    }

    input.status = payload.status;
    input.priority = 'MEDIUM';
  }

  if (payload.priority !== undefined) {
    if (!isTaskPriority(payload.priority)) {
      throw new AppError(400, 'priority must be LOW, MEDIUM or HIGH');
    }

    input.priority = payload.priority;
  }

  if (Object.keys(input).length === 0) {
    throw new AppError(400, 'At least one task field must be provided');
  }

  return input;
}

export function createTasksService(dependencies: TasksServiceDependencies) {
  const { repository, cache } = dependencies;

  return {
    async listTasks(search?: unknown): Promise<Task[]> {
      const normalizedSearch = typeof search === 'string' ? search.trim() : '';

      if (normalizedSearch) {
        return repository.searchTasks(normalizedSearch);
      }

      let cachedTasks: Task[] | null = null;

      try {
        cachedTasks = await cache.getTasksList();
      } catch (error) {
        console.warn('Tasks cache read failed, continuing with PostgreSQL', error);
      }

      if (cachedTasks) {
        return cachedTasks;
      }

      const tasks = await repository.listTasks();
      try {
        await cache.setTasksList(tasks);
      } catch (error) {
        console.warn('Tasks cache write failed', error);
      }

      return tasks;
    },

    async getTask(id: string): Promise<Task> {
      validateTaskId(id);

      const task = await repository.findTaskById(id);

      if (!task) {
        throw new AppError(404, 'Task not found');
      }

      return task;
    },

    async createTask(payload: unknown): Promise<Task> {
      const input = validateCreateTaskInput(payload);
      const task = await repository.createTask(input);
      try {
        await cache.invalidateTasksList();
      } catch (error) {
        console.warn('Tasks cache invalidation failed', error);
      }

      return task;
    },

    async updateTask(id: string, payload: unknown): Promise<Task> {
      validateTaskId(id);

      const input = validateUpdateTaskInput(payload);
      const task = await repository.updateTask(id, input);

      if (!task) {
        throw new AppError(404, 'Task not found');
      }

      try {
        await cache.invalidateTasksList();
      } catch (error) {
        console.warn('Tasks cache invalidation failed', error);
      }

      return task;
    },

    async deleteTask(id: string): Promise<void> {
      validateTaskId(id);

      const deleted = await repository.deleteTask(id);

      if (!deleted) {
        throw new AppError(404, 'Task not found');
      }

      try {
        await cache.invalidateTasksList();
      } catch (error) {
        console.warn('Tasks cache invalidation failed', error);
      }
    }
  };
}

export type TasksService = ReturnType<typeof createTasksService>;

export const tasksService = createTasksService({
  cache: tasksCache,
  repository: tasksRepository
});
