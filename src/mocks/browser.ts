import { setupWorker } from 'msw/browser';
import type { ApiConfig } from '@/shared/api/config';
import { createMockRuntime } from './create-mock-runtime';
import { LocalStorageStore } from './store/storage';
import { createHandlers, onUnhandledFrame } from './handlers';
export async function startBrowserMock(config: ApiConfig) {
  const runtime = createMockRuntime({
    store: new LocalStorageStore(window.localStorage),
    delayMs: config.mockDelayMs,
  });
  const worker = setupWorker(
    ...createHandlers(
      runtime,
      new URL(config.baseUrl, window.location.origin).href,
    ),
  );
  await worker.start({ onUnhandledFrame, quiet: true });
  const controls = {
    reset() {
      worker.resetHandlers();
      runtime.reset();
      window.dispatchEvent(new Event('saas-hub:mock-reset'));
    },
    scenario: runtime.setScenario,
    stop: () => worker.stop(),
  };
  window.__saasHubMock = controls;
  return controls;
}
declare global {
  interface Window {
    __saasHubMock?: Awaited<ReturnType<typeof startBrowserMock>>;
  }
}
