export interface ApiConfig {
  mode: 'mock' | 'real';
  baseUrl: string;
  mockDelayMs: number;
}
export function readApiConfig(env: Record<string, unknown>): ApiConfig {
  const mode = env.VITE_API_MODE ?? 'mock';
  if (mode !== 'mock' && mode !== 'real')
    throw new Error('VITE_API_MODE must be mock or real');
  const baseUrl = env.VITE_API_BASE_URL ?? '/api/v1';
  if (
    typeof baseUrl !== 'string' ||
    !baseUrl.trim() ||
    (!baseUrl.startsWith('/') && !/^https?:\/\//.test(baseUrl))
  )
    throw new Error('Invalid API base URL');
  const mockDelayMs = Number(env.VITE_MOCK_DELAY_MS ?? 300);
  if (
    !Number.isSafeInteger(mockDelayMs) ||
    mockDelayMs < 0 ||
    mockDelayMs > 10000
  )
    throw new Error('Mock delay must be an integer from 0 to 10000');
  return { mode, baseUrl: baseUrl.replace(/\/$/, ''), mockDelayMs };
}
export const apiConfig = readApiConfig(import.meta.env);
