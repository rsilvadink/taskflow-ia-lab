interface ApiErrorResponse {
  error?: {
    message?: string;
  };
}

export function buildApiUrl(path: string, baseUrl = import.meta.env.VITE_API_BASE_URL ?? '') {
  if (!baseUrl) {
    return path;
  }

  return `${baseUrl.replace(/\/$/, '')}${path}`;
}

export async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as ApiErrorResponse;
    return payload.error?.message ?? `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
}
