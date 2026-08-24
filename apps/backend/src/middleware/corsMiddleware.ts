import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

function isAllowedOrigin(origin: string): boolean {
  return allowedOrigins.includes('*') || allowedOrigins.includes(origin);
}

export function corsMiddleware(request: Request, response: Response, next: NextFunction) {
  const origin = request.header('Origin');

  if (origin && isAllowedOrigin(origin)) {
    response.header('Access-Control-Allow-Origin', origin);
    response.header('Vary', 'Origin');
  }

  response.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  response.header('Access-Control-Allow-Headers', 'Content-Type');

  if (request.method === 'OPTIONS') {
    response.sendStatus(204);
    return;
  }

  next();
}
