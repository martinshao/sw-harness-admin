import { setupServer } from 'msw/node';
import { createMockRuntime } from './create-mock-runtime';
import { createHandlers, onUnhandledFrame } from './handlers';
export function createMockServer(baseUrl = 'http://localhost/api/v1') {
  const runtime = createMockRuntime();
  const server = setupServer(...createHandlers(runtime, baseUrl));
  const unmatched: Error[] = [];
  let listening = false;
  return {
    runtime,
    server,
    start: () => {
      server.listen({
        onUnhandledFrame: async (frame) => {
          try {
            await onUnhandledFrame(frame);
          } catch (error) {
            unmatched.push(
              error instanceof Error ? error : new Error(String(error)),
            );
            throw error;
          }
        },
      });
      listening = true;
    },
    reset: () => {
      server.resetHandlers();
      runtime.reset();
    },
    close: () => {
      if (listening) {
        server.close();
        listening = false;
      }
      const errors = unmatched.splice(0);
      if (errors.length)
        throw new AggregateError(
          errors,
          'Unexpected unmatched network request: ' +
            errors.map((error) => error.message).join('; '),
        );
    },
  };
}
