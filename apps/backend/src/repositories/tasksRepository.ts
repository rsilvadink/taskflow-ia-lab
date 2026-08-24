import { randomUUID } from 'node:crypto';
import type { Task, TaskStatus, TaskPriority, UpdateTaskInput } from '@taskflow/shared';
import { pool } from '../db/pool';

interface TaskRow {
  id: string;
  title: string;
  author: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  created_at: Date;
  updated_at: Date;
}

interface NewTask {
  title: string;
  author: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
}

function mapTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    description: row.description,
    status: row.status,
    priority: row.priority,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString()
  };
}

export const tasksRepository = {
  async listTasks(): Promise<Task[]> {
    const result = await pool.query<TaskRow>(`
      SELECT id, title, author, description, status, priority, created_at, updated_at
      FROM tasks
      ORDER BY created_at DESC
    `);

    return result.rows.map(mapTask);
  },

  async searchTasks(search: string): Promise<Task[]> {
    const result = await pool.query<TaskRow>(
      `
        SELECT id, title, author, description, status, priority, created_at, updated_at
        FROM tasks
        WHERE title ILIKE '%' || $1 || '%'
           OR author ILIKE '%' || $1 || '%'
           OR description ILIKE '%' || $1 || '%'
        ORDER BY created_at DESC
      `,
      [search]
    );

    return result.rows.map(mapTask);
  },

  async findTaskById(id: string): Promise<Task | null> {
    const result = await pool.query<TaskRow>(
      `
        SELECT id, title, author, description, status, priority, created_at, updated_at
        FROM tasks
        WHERE id = $1
      `,
      [id]
    );

    return result.rows[0] ? mapTask(result.rows[0]) : null;
  },

  async createTask(input: NewTask): Promise<Task> {
    const id = randomUUID();
    const result = await pool.query<TaskRow>(
      `
        INSERT INTO tasks (id, title, author, description, status, priority)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING id, title, author, description, status, priority, created_at, updated_at
      `,
      [id, input.title, input.author, input.description, input.status, input.priority]
    );

    return mapTask(result.rows[0]);
  },

  async updateTask(id: string, input: UpdateTaskInput): Promise<Task | null> {
    const values: unknown[] = [];
    const assignments: string[] = [];

    const addAssignment = (column: string, value: string) => {
      values.push(value);
      assignments.push(`${column} = $${values.length}`);
    };

    if (input.title !== undefined) {
      addAssignment('title', input.title);
    }

    if (input.author !== undefined) {
      addAssignment('author', input.author);
    }

    if (input.description !== undefined) {
      addAssignment('description', input.description);
    }

    if (input.status !== undefined) {
      addAssignment('status', input.status);
    }

    if (input.priority !== undefined) {
      addAssignment('priority', input.priority);
    }

    values.push(id);

    const result = await pool.query<TaskRow>(
      `
        UPDATE tasks
        SET ${assignments.join(', ')}, updated_at = now()
        WHERE id = $${values.length}
        RETURNING id, title, author, description, status, priority, created_at, updated_at
      `,
      values
    );

    return result.rows[0] ? mapTask(result.rows[0]) : null;
  },

  async deleteTask(id: string): Promise<boolean> {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1', [id]);

    return (result.rowCount ?? 0) > 0;
  }
};

export type TasksRepository = typeof tasksRepository;
