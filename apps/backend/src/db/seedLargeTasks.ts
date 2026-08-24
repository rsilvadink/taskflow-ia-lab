import { randomUUID } from 'node:crypto';
import { pool } from './pool';

const DEFAULT_TASK_COUNT = 50000;
const BATCH_SIZE = 1000;
const statuses = ['TODO', 'IN_PROGRESS', 'DONE'] as const;
const priorities = ['LOW', 'MEDIUM', 'HIGH'] as const;

function parseCount(value: string | undefined): number {
  if (!value) {
    return DEFAULT_TASK_COUNT;
  }

  const count = Number(value);

  if (!Number.isInteger(count) || count < 1) {
    throw new Error('Seed count must be a positive integer');
  }

  return count;
}

function buildTask(index: number) {
  const priority = priorities[index % priorities.length];
  const status = statuses[index % statuses.length];
  const keyword = index % 10 === 0 ? 'relatorio financeiro urgente' : `cliente ${index % 500}`;

  return {
    id: randomUUID(),
    title: `Seed task ${index} ${keyword}`,
    author: 'Rafael',
    description: `Registro gerado para exercicio de busca lenta sem indice. Lote ${Math.floor(
      index / BATCH_SIZE
    )}. Palavra ${keyword}.`,
    status,
    priority
  };
}

async function insertBatch(startIndex: number, count: number): Promise<void> {
  const tasks = Array.from({ length: count }, (_, offset) => buildTask(startIndex + offset));
  const values: string[] = [];
  const parameters: string[] = [];

  tasks.forEach((task, index) => {
    const base = index * 6;
    values.push(
      `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6})`
    );
    parameters.push(task.id, task.title, task.author, task.description, task.status, task.priority);
  });

  await pool.query(
    `
      INSERT INTO tasks (id, title, author, description, status, priority)
      VALUES ${values.join(', ')}
    `,
    parameters
  );
}

async function main(): Promise<void> {
  const total = parseCount(process.argv[2] ?? process.env.SEED_TASK_COUNT);
  const startedAt = Date.now();

  for (let inserted = 0; inserted < total; inserted += BATCH_SIZE) {
    const batchSize = Math.min(BATCH_SIZE, total - inserted);
    await insertBatch(inserted + 1, batchSize);
    console.log(`Inserted ${inserted + batchSize}/${total} tasks`);
  }

  console.log(`Seed completed in ${Date.now() - startedAt}ms`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void pool.end();
  });
