import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Task } from '@taskflow/shared';
import { createTasksService, validateUpdateTaskInput } from './tasksService';
import type { TasksCache } from './tasksCache';
import type { TasksRepository } from '../repositories/tasksRepository';

const task: Task = {
  id: '19b5c841-22f2-4db5-979b-6d7b4b1a2a9a',
  title: 'Primeira tarefa',
  author: 'Rafael',
  description: '',
  status: 'TODO',
  priority: 'HIGH',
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

describe('task bug sentinels', () => {
  it('keeps partial status updates scoped to status only', () => {
    assert.deepEqual(validateUpdateTaskInput({ status: 'DONE' }), {
      status: 'DONE'
    });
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
});
