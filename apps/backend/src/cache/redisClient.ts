import { createClient } from 'redis';
import { env } from '../config/env';

type RedisClient = ReturnType<typeof createClient>;

let client: RedisClient | undefined;

export async function getRedisClient(): Promise<RedisClient | null> {
  if (!env.redisUrl) {
    return null;
  }

  if (!client) {
    client = createClient({
      socket: {
        connectTimeout: 500,
        reconnectStrategy: false
      },
      url: env.redisUrl
    });

    client.on('error', (error: Error) => {
      console.warn('Redis client error', error.message);
    });
  }

  if (!client.isOpen) {
    try {
      await client.connect();
    } catch (error) {
      console.warn('Redis unavailable, continuing without cache', error);
      return null;
    }
  }

  return client;
}

export async function closeRedisClient() {
  if (client?.isOpen) {
    await client.quit();
  }
}
