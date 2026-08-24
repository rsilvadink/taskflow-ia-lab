import { Pool } from 'pg';
import { env } from '../config/env';

export const pool = new Pool({
  connectionString: env.databaseUrl
});

export async function closeDatabasePool() {
  await pool.end();
}
