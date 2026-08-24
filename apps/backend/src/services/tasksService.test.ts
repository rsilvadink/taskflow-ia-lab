import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Task } from '@taskflow/shared';
import { AppError } from '../errors/appError';
import type { TasksCache } from './tasksCache';
import {
  createTasksService,
  validateCreateTaskInput,
  validateUpdateTaskInput
} from './tasksService';
import type { TasksRepository } from '../repositories/tasksRepository';

const task: Task = {
  id: '19b5c841-22f2-4db5-979b-6d7b4b1a2a9a',
  title: 'Primeira tarefa',
  author: 'Rafael',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  createdAt: '2026-08-14T00:00:00.000Z',
  updatedAt: '2026-08-14T00:00:00.000Z'
};

function createRepositoryFake(overrides: Partial<TasksRepository> = {}): TasksRepository {
  return {
    async createTask() {
      return task;
    },
    async deleteTask() {
      return true;
    },
    async findTaskById() {
      return task;
    },
    async listTasks() {
      return [task];
    },
    async searchTasks() {
      return [task];
    },
    async updateTask() {
      return task;
    },
    ...overrides
  };
}

function createCacheFake(overrides: Partial<TasksCache> = {}): TasksCache {
  return {
    async getTasksList() {
      return null;
    },
    async invalidateTasksList() {},
    async setTasksList() {},
    ...overrides
  };
}

describe('task input validation', () => {
  it('normalizes valid create payloads with defaults', () => {
    assert.deepEqual(validateCreateTaskInput({ title: '  Criar baseline  ', author: '  Rafael  ' }), {
      title: 'Criar baseline',
      author: 'Rafael',
      description: '',
      status: 'TODO',
      priority: 'MEDIUM'
    });
  });

  it('rejects create payloads without title', () => {
    assert.throws(
      () => validateCreateTaskInput({ title: '   ' }),
      (error) => error instanceof AppError && error.statusCode === 400
    );
  });

  it('rejects create payloads without author', () => {
    assert.throws(
      () => validateCreateTaskInput({ title: 'Criar baseline', author: '   ' }),
      (error) => error instanceof AppError && error.statusCode === 400
    );
  });

  it('rejects invalid enum values', () => {
    assert.throws(
      () => validateUpdateTaskInput({ status: 'BLOCKED' }),
      (error) => error instanceof AppError && error.statusCode === 400
    );
  });

  it('keeps partial status updates scoped to status only', () => {
    assert.deepEqual(validateUpdateTaskInput({ status: 'DONE' }), {
      status: 'DONE'
    });
  });
});

describe('tasks service cache behavior', () => {
  it('returns cached task list when available', async () => {
    let repositoryCalled = false;
    const service = createTasksService({
      cache: createCacheFake({
        async getTasksList() {
          return [task];
        }
      }),
      repository: createRepositoryFake({
        async listTasks() {
          repositoryCalled = true;
          return [];
        }
      })
    });

    await assert.doesNotReject(async () => {
      assert.deepEqual(await service.listTasks(), [task]);
    });
    assert.equal(repositoryCalled, false);
  });

  it('falls back to repository and writes cache on miss', async () => {
    let cacheWritten = false;
    const service = createTasksService({
      cache: createCacheFake({
        async setTasksList(tasks) {
          cacheWritten = tasks.length === 1;
        }
      }),
      repository: createRepositoryFake()
    });

    assert.deepEqual(await service.listTasks(), [task]);
    assert.equal(cacheWritten, true);
  });

  it('falls back to repository when cache read fails', async () => {
    const service = createTasksService({
      cache: createCacheFake({
        async getTasksList() {
          throw new Error('Redis unavailable');
        }
      }),
      repository: createRepositoryFake()
    });

    assert.deepEqual(await service.listTasks(), [task]);
  });

  it('searches tasks without using the list cache', async () => {
    let cacheRead = false;
    let searchTerm = '';
    const service = createTasksService({
      cache: createCacheFake({
        async getTasksList() {
          cacheRead = true;
          return [task];
        }
      }),
      repository: createRepositoryFake({
        async searchTasks(search) {
          searchTerm = search;
          return [];
        }
      })
    });

    assert.deepEqual(await service.listTasks('  cache  '), []);
    assert.equal(searchTerm, 'cache');
    assert.equal(cacheRead, false);
  });

  it('invalidates cache after create, update and delete', async () => {
    let invalidations = 0;
    const service = createTasksService({
      cache: createCacheFake({
        async invalidateTasksList() {
          invalidations += 1;
        }
      }),
      repository: createRepositoryFake()
    });

    await service.createTask({ title: 'Nova tarefa', author: 'Rafael' });
    await service.updateTask(task.id, { status: 'DONE' });
    await service.deleteTask(task.id);

    assert.equal(invalidations, 3);
  });

  it('returns not found for missing tasks', async () => {
    const service = createTasksService({
      cache: createCacheFake(),
      repository: createRepositoryFake({
        async findTaskById() {
          return null;
        }
      })
    });

    await assert.rejects(
      () => service.getTask(task.id),
      (error) => error instanceof AppError && error.statusCode === 404
    );
  });
});
