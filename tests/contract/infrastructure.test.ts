import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { http, HttpResponse } from 'msw';
import {
  readFileSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';
import { contractHarness, customerId, newCustomer } from './support';
import { createApiClient } from '../../src/shared/api/client';
import { ApiError } from '../../src/shared/api/api-error';
import {
  operations,
  validateSchema,
  resolveOperation,
  validateResponse,
} from '../../src/shared/api/contract-validator';
import { readApiConfig } from '../../src/shared/api/config';
import {
  MemoryStore,
  LocalStorageStore,
  storageKey,
} from '../../src/mocks/store/storage';
import { createMockRuntime } from '../../src/mocks/create-mock-runtime';
import { parsePriceMinor, formatPriceMinor } from '../../src/shared/lib/money';
async function rejected(promise: Promise<unknown>): Promise<ApiError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof ApiError) return error;
    throw error;
  }
  throw new Error('Expected ApiError rejection');
}
let h: ReturnType<typeof contractHarness>;
beforeEach(() => {
  h = contractHarness();
  h.start();
});
afterEach(() => {
  h.close();
  vi.restoreAllMocks();
});
it('CT-INF-001/002 OpenAPI3.1 with thirteen unique operations', () => {
  const spec: unknown = parse(readFileSync('contracts/openapi.yaml', 'utf8'));
  expect(spec).toHaveProperty('openapi', '3.1.0');
  expect(operations).toHaveLength(13);
  expect(new Set(operations.map((op) => op.id)).size).toBe(13);
});
it('CT-INF-003 examples validate, invalid formats and enum are rejected', () => {
  expect(() =>
    validateSchema('Plan', { priceMinor: '29.99', status: 'active' }),
  ).toThrow(/priceMinor|status/);
  expect(() =>
    validateSchema('Customer', {
      ...h.runtime.customers.get(customerId()),
      id: 'not-uuid',
    }),
  ).toThrow(/uuid/);
  expect(() =>
    validateSchema('Customer', {
      ...h.runtime.customers.get(customerId()),
      email: 'invalid',
    }),
  ).toThrow(/email/);
  expect(() =>
    validateSchema('Customer', {
      ...h.runtime.customers.get(customerId()),
      createdAt: 'not-a-date',
    }),
  ).toThrow(/date-time/);
});
it('CT-INF-004 read-only generated asset drift positive and negative', () => {
  expect(
    execFileSync(
      process.execPath,
      ['harness/scripts/api-artifacts.mjs', '--check'],
      { encoding: 'utf8' },
    ),
  ).toContain('match contract');
  const root = mkdtempSync(join(tmpdir(), 'saas-api-drift-'));
  try {
    mkdirSync(join(root, 'contracts'), { recursive: true });
    writeFileSync(
      join(root, 'contracts/openapi.yaml'),
      readFileSync('contracts/openapi.yaml'),
    );
    execFileSync(process.execPath, [
      'harness/scripts/api-artifacts.mjs',
      '--root',
      root,
    ]);
    const file = join(root, 'contracts/generated/api.d.ts');
    writeFileSync(file, '// Deliberately stale artifact\n');
    expect(() =>
      execFileSync(
        process.execPath,
        ['harness/scripts/api-artifacts.mjs', '--root', root, '--check'],
        { stdio: 'pipe' },
      ),
    ).toThrow();
    expect(readFileSync(file, 'utf8')).toBe('// Deliberately stale artifact\n');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}, 15000);
it('CT-INF-005 client handles empty 204', async () => {
  const result = await h.client.DELETE('/customers/{id}', {
    params: { path: { id: customerId() } },
  });
  expect(result.response.status).toBe(204);
  expect(result.data).toBeUndefined();
});
it('CT-INF-006 client maps 400 field errors', async () => {
  // Transport-valid but invalid after domain normalization.
  const error = await rejected(
    h.client.POST('/customers', { body: { ...newCustomer(), name: '  ' } }),
  );
  expect(error).toMatchObject({
    kind: 'http',
    status: 400,
    code: 'VALIDATION_ERROR',
  });
  expect(error.fieldErrors.length).toBeGreaterThan(0);
});
it('CT-INF-007 client maps 409 with request ID', async () => {
  const error = await rejected(
    h.client.POST('/customers', {
      body: { ...newCustomer(), email: 'contact1@example.test' },
    }),
  );
  expect(error).toMatchObject({
    kind: 'http',
    status: 409,
    code: 'CUSTOMER_EMAIL_DUPLICATED',
  });
  expect(typeof error.requestId).toBe('string');
});
it('CT-INF-008 explicit server failure', async () => {
  h.runtime.setScenario('SERVER_ERROR');
  await expect(h.client.GET('/customers')).rejects.toMatchObject({
    kind: 'http',
    status: 500,
    code: 'INTERNAL_ERROR',
  });
});
it('CT-INF-009 network failure has no fabricated HTTP status', async () => {
  h.runtime.setScenario('NETWORK_ERROR');
  await expect(h.client.GET('/customers')).rejects.toMatchObject({
    kind: 'network',
    status: undefined,
    code: 'NETWORK_ERROR',
  });
});
it('CT-INF-010 cancellation is distinct from failure', async () => {
  h.runtime.setScenario('SLOW');
  const controller = new AbortController();
  const outcome = expect(
    h.client.GET('/customers', { signal: controller.signal }),
  ).rejects.toMatchObject({ kind: 'cancelled', status: undefined });
  controller.abort();
  await outcome;
});
it('CT-INF-011 malformed response triggers operation-specific contract error', async () => {
  h.runtime.setScenario('INVALID_RESPONSE');
  const error = await rejected(h.client.GET('/plans'));
  expect(error).toMatchObject({ kind: 'contract', code: 'CONTRACT_ERROR' });
  expect(error.message).toContain('listPlans 200');
});
it('CT-INF-012 undocumented raw business requests fail the test lifecycle, not the real network', async () => {
  const response = await fetch('http://localhost/api/v1/invoices');
  expect(response.status).toBe(500);
  expect(() => h.close()).toThrow(/Undocumented API request/);
});
it('CT-INF-013 reset restores data independently of handlers', async () => {
  await h.client.DELETE('/customers/{id}', {
    params: { path: { id: customerId() } },
  });
  h.runtime.setScenario('EMPTY');
  h.reset();
  expect((await h.client.GET('/customers')).data?.total).toBe(30);
  expect(
    (
      await h.client.GET('/customers/{id}', {
        params: { path: { id: customerId() } },
      })
    ).data?.id,
  ).toBe(customerId());
});
it('CT-INF-014 handler reset alone does not reset data, full reset does', async () => {
  await h.client.DELETE('/customers/{id}', {
    params: { path: { id: customerId() } },
  });
  h.server.use(
    http.get('http://localhost/api/v1/customers', () => HttpResponse.error()),
  );
  h.server.resetHandlers();
  expect((await h.client.GET('/customers')).data?.total).toBe(29);
  h.reset();
  expect((await h.client.GET('/customers')).data?.total).toBe(30);
});
it('CT-INF-015 mock/real config validated without changing consumers', () => {
  expect(readApiConfig({})).toEqual({
    mode: 'mock',
    baseUrl: '/api/v1',
    mockDelayMs: 300,
  });
  expect(
    readApiConfig({
      VITE_API_MODE: 'real',
      VITE_API_BASE_URL: 'https://backend.example.test/api/v1',
    }).mode,
  ).toBe('real');
  expect(() => readApiConfig({ VITE_API_MODE: 'fake' })).toThrow();
  expect(() => readApiConfig({ VITE_MOCK_DELAY_MS: -1 })).toThrow();
  expect(() =>
    readApiConfig({ VITE_API_BASE_URL: 'javascript:invalid' }),
  ).toThrow();
});
it('timeout has distinct kind and cannot retry writes silently', async () => {
  const client = createApiClient({
    baseUrl: 'http://localhost/api/v1',
    timeoutMs: 10,
    fetch: (request) =>
      new Promise<Response>((_resolve, reject) => {
        request.signal.addEventListener(
          'abort',
          () => reject(new Error('Transport aborted')),
          { once: true },
        );
      }),
  });
  await expect(
    client.POST('/customers', { body: newCustomer() }),
  ).rejects.toMatchObject({
    kind: 'timeout',
    code: 'REQUEST_TIMEOUT',
    status: undefined,
  });
});
it('wrong content-type and undocumented status are contract failures', async () => {
  const op = resolveOperation(
    'GET',
    'http://localhost/api/v1/customers',
  ).operation;
  await expect(
    validateResponse(
      op,
      new Response('{}', {
        status: 200,
        headers: { 'content-type': 'text/plain' },
      }),
    ),
  ).rejects.toThrow(/application\/json/);
  await expect(
    validateResponse(
      op,
      new Response('{}', {
        status: 202,
        headers: { 'content-type': 'application/json' },
      }),
    ),
  ).rejects.toThrow(/Undocumented HTTP status/);
});
it('memory stores isolate instances and return defensive copies', () => {
  const a = new MemoryStore(),
    b = new MemoryStore();
  const data = a.read();
  data.customers.length = 0;
  expect(a.read().customers).toHaveLength(30);
  a.write(data);
  expect(b.read().customers).toHaveLength(30);
});
it('persistent storage refresh and reset are versioned, corruption is visible', () => {
  const map = new Map<string, string>();
  const storage = {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
  const a = new LocalStorageStore(storage);
  const data = a.read();
  data.customers.pop();
  a.write(data);
  expect(new LocalStorageStore(storage).read().customers).toHaveLength(29);
  a.reset();
  expect(new LocalStorageStore(storage).read().customers).toHaveLength(30);
  const warn = vi.fn();
  map.set(storageKey, '{"version":999}');
  expect(new LocalStorageStore(storage, warn).read().customers).toHaveLength(
    30,
  );
  expect(warn).toHaveBeenCalledOnce();
  map.set(storageKey, 'invalid');
  new LocalStorageStore(storage, warn);
  expect(warn).toHaveBeenCalledTimes(2);
});
it('injectable clock and id make writes reproducible', () => {
  const runtime = createMockRuntime({
    clock: { now: () => '2026-02-01T00:00:00.000Z', id: () => customerId(999) },
  });
  const customer = runtime.customers.create(newCustomer());
  expect(customer.id).toBe(customerId(999));
  expect(customer.createdAt).toBe('2026-02-01T00:00:00.000Z');
});
it.each(['-1', '29.999', 'NaN', '1e2', '', '90071992547409.92'])(
  'rejects invalid decimal input %s',
  (input) => expect(() => parsePriceMinor(input)).toThrow(),
);
it.each([
  ['29.99', 2999],
  ['0', 0],
  ['1.2', 120],
  ['90071992547409.91', Number.MAX_SAFE_INTEGER],
])('exact decimal conversion %s', (input, expected) => {
  expect(parsePriceMinor(input)).toBe(expected);
  expect(parsePriceMinor(formatPriceMinor(expected).slice(1))).toBe(expected);
});
it('validates query types on the client before transport', async () => {
  const transport = vi.fn<(request: Request) => Promise<Response>>();
  const client = createApiClient({
    baseUrl: 'http://localhost/api/v1',
    fetch: transport,
  });
  await expect(
    client.GET('/customers', { params: { query: { page: 0 } } }),
  ).rejects.toBeInstanceOf(ApiError);
  expect(transport).not.toHaveBeenCalled();
});
it('real HTTP transport uses the same typed consumer without MSW or component changes', async () => {
  const { createServer } = await import('node:http');
  const { createCustomersApi } = await import('../../src/features/customers');
  const snapshot = h.runtime.customers.list({});
  h.close();
  const backend = createServer((_request, response) => {
    response.writeHead(200, { 'content-type': 'application/json' });
    response.end(JSON.stringify(snapshot));
  });
  await new Promise<void>((resolve, reject) => {
    backend.once('error', reject);
    backend.listen(0, '127.0.0.1', resolve);
  });
  const address = backend.address();
  if (!address || typeof address === 'string')
    throw new Error('Missing test server port');
  try {
    const client = createApiClient({
      baseUrl: `http://127.0.0.1:${address.port}/api/v1`,
    });
    expect((await createCustomersApi(client).list()).total).toBe(30);
    const { initializeMock } = await import('../../src/app/config/mock');
    await initializeMock({
      mode: 'real',
      baseUrl: `http://127.0.0.1:${address.port}/api/v1`,
      mockDelayMs: 0,
    });
  } finally {
    await new Promise<void>((resolve, reject) =>
      backend.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
it('normal server response drift is a 500, not a client validation error', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.spyOn(h.runtime.customers, 'list').mockReturnValue({
    items: [],
    total: -1,
    page: 1,
    pageSize: 20,
  });
  const { response, data } = await h.call<{ code: string }>('GET', 'customers');
  expect(response.status).toBe(500);
  expect(data.code).toBe('INTERNAL_ERROR');
});

it('malformed escaped path is a request validation error, not a server or network failure', async () => {
  const response = await fetch('http://localhost/api/v1/customers/%ZZ');
  expect(response.status).toBe(400);
  await validateResponse(
    resolveOperation('GET', `http://localhost/api/v1/customers/${customerId()}`)
      .operation,
    response,
  );
  await expect(
    h.client.GET('/customers/{id}', { params: { path: { id: '%ZZ' } } }),
  ).rejects.toMatchObject({ kind: 'contract' });
});
it('explicit duplicate, not-found and transition scenarios reset independently', async () => {
  h.runtime.setScenario('DUPLICATE_EMAIL');
  await expect(
    h.client.POST('/customers', { body: newCustomer() }),
  ).rejects.toMatchObject({ status: 409 });
  h.reset();
  expect(
    (await h.client.POST('/customers', { body: newCustomer() })).response
      .status,
  ).toBe(201);
  h.runtime.setScenario('NOT_FOUND');
  await expect(
    h.client.GET('/customers/{id}', { params: { path: { id: customerId() } } }),
  ).rejects.toMatchObject({ status: 404 });
  h.reset();
  expect(
    (
      await h.client.GET('/customers/{id}', {
        params: { path: { id: customerId() } },
      })
    ).response.status,
  ).toBe(200);
  const id = '20000000-0000-4000-8000-000000000001';
  h.runtime.setScenario('INVALID_TRANSITION');
  await expect(
    h.client.POST('/plans/{id}/publish', { params: { path: { id } } }),
  ).rejects.toMatchObject({ status: 409 });
  h.reset();
  expect(
    (await h.client.POST('/plans/{id}/publish', { params: { path: { id } } }))
      .data?.status,
  ).toBe('PUBLISHED');
});
it('slow scenario uses a deterministic delay without random failure', async () => {
  h.runtime.setScenario('SLOW');
  const start = Date.now();
  expect((await h.client.GET('/customers')).response.status).toBe(200);
  expect(Date.now() - start).toBeGreaterThanOrEqual(450);
});
it('request media type and malformed JSON fail without data side effects', async () => {
  const before = h.runtime.store.read();
  for (const [body, type] of [
    ['{', 'application/json'],
    [JSON.stringify(newCustomer()), 'text/plain'],
  ]) {
    const response = await fetch('http://localhost/api/v1/customers', {
      method: 'POST',
      headers: { 'content-type': type ?? '' },
      body: body ?? '',
    });
    expect(response.status).toBe(400);
  }
  expect(h.runtime.store.read()).toEqual(before);
});
