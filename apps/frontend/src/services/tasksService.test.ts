import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildApiUrl,
  createTask,
  deleteTask,
  fetchTasks,
  updateTask
} from './tasksService';

const task = {
  id: '19b5c841-22f2-4db5-979b-6d7b4b1a2a9a',
  title: 'Primeira tarefa',
  author: 'Rafael',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  createdAt: '2026-08-14T00:00:00.000Z',
  updatedAt: '2026-08-14T00:00:00.000Z'
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('buildApiUrl', () => {
  it('uses relative paths when no base URL is configured', () => {
    expect(buildApiUrl('/api/tasks', '')).toBe('/api/tasks');
  });

  it('uses the configured API base URL without duplicating slashes', () => {
    expect(buildApiUrl('/api/tasks', 'https://api.example.com/')).toBe(
      'https://api.example.com/api/tasks'
    );
  });
});

describe('tasks service', () => {
  it('fetches tasks', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([task]), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      })
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchTasks()).resolves.toEqual([task]);
    expect(fetchMock).toHaveBeenCalledWith('/api/tasks', {
      headers: { 'Content-Type': 'application/json' }
    });
  });

  it('fetches tasks with search query', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([task]), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      })
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchTasks('  alta prioridade  ')).resolves.toEqual([task]);
    expect(fetchMock).toHaveBeenCalledWith('/api/tasks?search=alta%20prioridade', {
      headers: { 'Content-Type': 'application/json' }
    });
  });

  it('creates tasks', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(task), {
        headers: { 'Content-Type': 'application/json' },
        status: 201
      })
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(createTask({ title: 'Primeira tarefa', author: 'Rafael' })).resolves.toEqual(task);
    expect(fetchMock).toHaveBeenCalledWith('/api/tasks', {
      body: JSON.stringify({ title: 'Primeira tarefa', author: 'Rafael' }),
      headers: { 'Content-Type': 'application/json' },
      method: 'POST'
    });
  });

  it('updates tasks', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ...task, status: 'DONE' }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      })
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(updateTask(task.id, { status: 'DONE' })).resolves.toEqual({
      ...task,
      status: 'DONE'
    });
  });

  it('deletes tasks', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));

    vi.stubGlobal('fetch', fetchMock);

    await expect(deleteTask(task.id)).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(`/api/tasks/${task.id}`, {
      method: 'DELETE'
    });
  });

  it('throws API error messages', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: { message: 'title is required' } }), {
          headers: { 'Content-Type': 'application/json' },
          status: 400
        })
      )
    );

    await expect(createTask({ title: '', author: 'Rafael' })).rejects.toThrow('title is required');
  });
});
