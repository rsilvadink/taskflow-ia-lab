import type { Request, Response } from 'express';
import type { HealthResponse } from '@taskflow/shared';

const healthResponse: HealthResponse = {
  status: 'ok',
  service: 'taskflow-api'
};

export function getHealth(_request: Request, response: Response<HealthResponse>) {
  response.status(200).json(healthResponse);
}
