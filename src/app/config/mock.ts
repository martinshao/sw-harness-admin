import type { ApiConfig } from '@/shared/api/config';
export async function initializeMock(config: ApiConfig) {
  if (config.mode !== 'mock') return;
  const { startBrowserMock } = await import('@/mocks/browser');
  await startBrowserMock(config);
}
