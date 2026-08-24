import type { CreateTaskInput, Task, UpdateTaskInput } from '@taskflow/shared';
import { buildApiUrl, parseErrorMessage } from './apiClient';

export { buildApiUrl };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers
    }
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return response.json() as Promise<T>;
}

export async function fetchTasks(search = ''): Promise<Task[]> {
  const trimmedSearch = search.trim();
  const path = trimmedSearch
    ? `/api/tasks?search=${encodeURIComponent(trimmedSearch)}`
    : '/api/tasks';

  return request<Task[]>(path);
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  return request<Task>('/api/tasks', {
    body: JSON.stringify(input),
    method: 'POST'
  });
}

export async function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  return request<Task>(`/api/tasks/${id}`, {
    body: JSON.stringify(input),
    method: 'PUT'
  });
}

export async function deleteTask(id: string): Promise<void> {
  const response = await fetch(buildApiUrl(`/api/tasks/${id}`), {
    method: 'DELETE'
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }
}
