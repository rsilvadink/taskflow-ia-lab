import type { Task } from '@taskflow/shared';
import { getRedisClient } from '../cache/redisClient';

const TASKS_LIST_CACHE_KEY = 'tasks:all';
const TASKS_LIST_CACHE_TTL_SECONDS = 30;

export const tasksCache = {
  async getTasksList(): Promise<Task[] | null> {
    const client = await getRedisClient();

    if (!client) {
      return null;
    }

    try {
      const cached = await client.get(TASKS_LIST_CACHE_KEY);

      if (!cached) {
        return null;
      }

      return JSON.parse(cached) as Task[];
    } catch (error) {
      console.warn('Failed to read tasks cache', error);
      return null;
    }
  },

  async setTasksList(tasks: Task[]): Promise<void> {
    const client = await getRedisClient();

    if (!client) {
      return;
    }

    try {
      await client.set(TASKS_LIST_CACHE_KEY, JSON.stringify(tasks), {
        EX: TASKS_LIST_CACHE_TTL_SECONDS
      });
    } catch (error) {
      console.warn('Failed to write tasks cache', error);
    }
  },

  async invalidateTasksList(): Promise<void> {
    const client = await getRedisClient();

    if (!client) {
      return;
    }

    try {
      await client.del(TASKS_LIST_CACHE_KEY);
    } catch (error) {
      console.warn('Failed to invalidate tasks cache', error);
    }
  }
};

export type TasksCache = typeof tasksCache;
