import type { ErrorRequestHandler } from 'express';
import { AppError } from '../errors/appError';

export const errorHandler: ErrorRequestHandler = (error, request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      error: {
        message: error.message
      }
    });
    return;
  }

  console.error('Unexpected request error', {
    body: request.body,
    error,
    method: request.method,
    path: request.path
  });

  response.status(500).json({
    error: {
      message: 'Unexpected internal error',
      details: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined
    }
  });
};
