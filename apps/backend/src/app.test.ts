import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Request, Response } from 'express';
import type { HealthResponse } from '@taskflow/shared';
import { getHealth } from './controllers/healthController';

describe('health endpoints', () => {
  it('returns service health payload', () => {
    let statusCode: number | undefined;
    let body: HealthResponse | undefined;

    const response: Partial<Response<HealthResponse>> = {
      status(code: number) {
        statusCode = code;

        return this as Response<HealthResponse>;
      },
      json(payload?: HealthResponse) {
        body = payload;

        return this as Response<HealthResponse>;
      }
    };

    getHealth({} as Request, response as Response<HealthResponse>);

    assert.equal(statusCode, 200);
    assert.deepEqual(body, {
      status: 'ok',
      service: 'taskflow-api'
    });
  });
});
