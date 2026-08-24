import type { HealthResponse } from '@taskflow/shared';
import { buildApiUrl } from './apiClient';

export async function fetchApiHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(buildApiUrl('/api/health'), { signal });

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return response.json() as Promise<HealthResponse>;
}

export function formatApiStatus(status: HealthResponse['status']): string {
  return status;
}
