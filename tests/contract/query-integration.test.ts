import { beforeEach, afterEach, it, expect } from 'vitest';
import { QueryObserver, MutationObserver } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { contractHarness, customerId, newCustomer, planId } from './support';
import {
  createApiQueryClient,
  shouldRetryQuery,
} from '../../src/shared/api/query';
import { ApiError } from '../../src/shared/api/api-error';
import { createCustomersApi, customerKeys } from '../../src/features/customers';
import { createPlansApi, planKeys } from '../../src/features/plans';
let h: ReturnType<typeof contractHarness>;
beforeEach(() => {
  h = contractHarness();
  h.start();
});
afterEach(() => h.close());
it('Query integration demo fetches transport data and mutation invalidates shared list keys', async () => {
  const api = createCustomersApi(h.client),
    cache = createApiQueryClient(true);
  const options = {
    queryKey: customerKeys.list(),
    queryFn: ({ signal }: { signal: AbortSignal }) => api.list({}, signal),
  };
  const observer = new QueryObserver(cache, options);
  const unsubscribe = observer.subscribe(() => undefined);
  try {
    await cache.fetchQuery(options);
    expect(cache.getQueryData<{ total: number }>(options.queryKey)?.total).toBe(
      30,
    );
    const mutation = new MutationObserver(cache, {
      mutationFn: api.create,
      onSuccess: async (data) => {
        cache.setQueryData(customerKeys.detail(data.id), data);
        await cache.invalidateQueries({ queryKey: customerKeys.lists() });
      },
    });
    const saved = await mutation.mutate(newCustomer());
    expect(saved.email).toBe('new@example.test');
    expect(cache.getQueryData<{ total: number }>(options.queryKey)?.total).toBe(
      31,
    );
    expect(cache.getQueryData(customerKeys.detail(saved.id))).toEqual(saved);
  } finally {
    unsubscribe();
    cache.clear();
  }
});
it('normalized keys share defaults and contain every active filter', () => {
  expect(customerKeys.list()).toEqual(
    customerKeys.list({ page: 1, pageSize: 20, keyword: ' ' }),
  );
  expect(customerKeys.list({ status: 'ACTIVE' })).not.toEqual(
    customerKeys.list({ status: 'INACTIVE' }),
  );
  expect(planKeys.list({ billingCycle: 'YEARLY' })).not.toEqual(
    planKeys.list({ billingCycle: 'MONTHLY' }),
  );
});
it('cancelled obsolete query cannot overwrite a different query key', async () => {
  const api = createCustomersApi(h.client),
    cache = createApiQueryClient(true);
  h.runtime.setScenario('SLOW');
  const pending = cache
    .fetchQuery({
      queryKey: customerKeys.list({ status: 'ACTIVE' }),
      queryFn: ({ signal }) => api.list({ status: 'ACTIVE' }, signal),
    })
    .catch((error) => error as unknown);
  await cache.cancelQueries({ queryKey: customerKeys.lists() });
  await pending;
  h.runtime.setScenario('NORMAL');
  const data = await cache.fetchQuery({
    queryKey: customerKeys.list({ status: 'INACTIVE' }),
    queryFn: ({ signal }) => api.list({ status: 'INACTIVE' }, signal),
  });
  expect(data.total).toBe(6);
  expect(
    cache.getQueryData(customerKeys.list({ status: 'ACTIVE' })),
  ).toBeUndefined();
  cache.clear();
});
it('GET network/5xx retries at most once, no retry for 4xx/contract/cancel/timeout', async () => {
  const cache = createApiQueryClient();
  cache.setDefaultOptions({
    queries: { ...cache.getDefaultOptions().queries, retryDelay: 0 },
  });
  let calls = 0;
  h.server.use(
    http.get('http://localhost/api/v1/customers', () => {
      calls++;
      return HttpResponse.json(
        { code: 'INTERNAL_ERROR', message: 'Explicit failure' },
        { status: 500 },
      );
    }),
  );
  await expect(
    cache.fetchQuery({
      queryKey: customerKeys.list(),
      queryFn: () => createCustomersApi(h.client).list(),
    }),
  ).rejects.toMatchObject({ status: 500 });
  expect(calls).toBe(2);
  for (const error of [
    new ApiError('http', 'BAD', 'Bad', { status: 400 }),
    new ApiError('contract', 'BAD', 'Bad'),
    new ApiError('cancelled', 'ABORT', 'Abort'),
    new ApiError('timeout', 'TIMEOUT', 'Timeout'),
  ])
    expect(shouldRetryQuery(0, error)).toBe(false);
  expect(
    shouldRetryQuery(1, new ApiError('network', 'NETWORK_ERROR', 'Network')),
  ).toBe(false);
  cache.clear();
});
it('write mutations never auto retry; successful write plus failed refresh is not resubmitted', async () => {
  const api = createCustomersApi(h.client),
    cache = createApiQueryClient(true);
  let writes = 0;
  const mutation = new MutationObserver(cache, {
    mutationFn: async () => {
      writes++;
      return api.create({ ...newCustomer(), email: 'contact1@example.test' });
    },
  });
  await expect(mutation.mutate(undefined)).rejects.toMatchObject({
    status: 409,
  });
  expect(writes).toBe(1);
  const options = { queryKey: customerKeys.list(), queryFn: () => api.list() };
  const observer = new QueryObserver(cache, options);
  const stop = observer.subscribe(() => undefined);
  await cache.fetchQuery(options);
  h.server.use(
    http.get('http://localhost/api/v1/customers', () =>
      HttpResponse.json(
        { code: 'INTERNAL_ERROR', message: 'Refresh failed' },
        { status: 500 },
      ),
    ),
  );
  const success = new MutationObserver(cache, {
    mutationFn: api.create,
    onSuccess: async () => {
      await cache.invalidateQueries({ queryKey: customerKeys.lists() });
    },
  });
  const created = await success.mutate(newCustomer());
  expect(created.id).toBeDefined();
  expect(success.getCurrentResult().status).toBe('success');
  expect(observer.getCurrentResult().isError).toBe(true);
  expect((await api.get(created.id)).email).toBe('new@example.test');
  stop();
  cache.clear();
});
it('plan publish/archive and deletion invalidate options and evict detail in consumer pattern', async () => {
  const api = createPlansApi(h.client),
    cache = createApiQueryClient(true);
  const plan = await api.publish(planId());
  cache.setQueryData(planKeys.detail(plan.id), plan);
  cache.setQueryData(planKeys.options(), [plan]);
  const archived = await api.archive(plan.id);
  cache.setQueryData(planKeys.detail(plan.id), archived);
  await cache.invalidateQueries({ queryKey: planKeys.options() });
  expect(cache.getQueryState(planKeys.options())?.isInvalidated).toBe(true);
  await api.remove(plan.id);
  cache.removeQueries({ queryKey: planKeys.detail(plan.id) });
  expect(cache.getQueryData(planKeys.detail(plan.id))).toBeUndefined();
  cache.clear();
});
it('customer status and deletion pass through the typed adapter', async () => {
  const api = createCustomersApi(h.client);
  expect((await api.status(customerId(), 'INACTIVE')).status).toBe('INACTIVE');
  await api.remove(customerId());
  await expect(api.get(customerId())).rejects.toMatchObject({ status: 404 });
});
