import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchApiHealth, formatApiStatus } from './healthService';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('formatApiStatus', () => {
  it('returns the API status label', () => {
    expect(formatApiStatus('ok')).toBe('ok');
  });
});

describe('fetchApiHealth', () => {
  it('fetches the API health from the relative backend path', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: 'ok', service: 'taskflow-api' }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200
      })
    );

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchApiHealth()).resolves.toEqual({
      status: 'ok',
      service: 'taskflow-api'
    });
    expect(fetchMock).toHaveBeenCalledWith('/api/health', { signal: undefined });
  });

  it('throws when the API health response is not successful', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 503 })));

    await expect(fetchApiHealth()).rejects.toThrow(
      'Health check failed with status 503'
    );
  });
});
