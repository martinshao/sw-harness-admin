import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import type { Plan } from '@/shared/api/types';
import {
  usePlanMutations,
  usePlanQuery,
  usePlansQuery,
} from '@/features/plans/hooks/use-plans';
import { planKeys } from '@/features/plans/model/query-keys';
import { createTestQueryClient } from '../utils/create-test-query-client';
const api = vi.hoisted(() => ({
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  publish: vi.fn(),
  archive: vi.fn(),
  remove: vi.fn(),
}));
vi.mock('@/features/plans/api/plans.api', () => ({
  createPlansApi: () => api,
}));
const plan: Plan = {
  id: '20000000-0000-4000-8000-000000000001',
  name: '套餐',
  description: null,
  priceMinor: 2999,
  currency: 'USD',
  billingCycle: 'MONTHLY',
  features: [],
  status: 'DRAFT',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
beforeEach(() => Object.values(api).forEach((mock) => mock.mockReset()));
function setup() {
  const client = createTestQueryClient();
  client.setQueryDefaults(planKeys.details(), { gcTime: Infinity });
  client.setQueryDefaults(planKeys.options(), { gcTime: Infinity });
  return {
    client,
    wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  };
}
it('canonical detail/list/options lifecycle for create, edit, publish, archive, delete', async () => {
  const { client, wrapper } = setup(),
    warn = vi.fn();
  api.list.mockResolvedValue({
    items: [plan],
    total: 1,
    page: 1,
    pageSize: 20,
  });
  api.create.mockResolvedValue(plan);
  api.update.mockResolvedValue({ ...plan, priceMinor: 3999 });
  api.publish.mockResolvedValue({ ...plan, status: 'PUBLISHED' });
  api.archive.mockResolvedValue({ ...plan, status: 'ARCHIVED' });
  api.remove.mockResolvedValue(undefined);
  client.setQueryData([...planKeys.options(), 'published'], [plan]);
  const hook = renderHook(
    () => ({ list: usePlansQuery({}), mutations: usePlanMutations(warn) }),
    { wrapper },
  );
  await waitFor(() => expect(hook.result.current.list.isSuccess).toBe(true));
  await act(() =>
    hook.result.current.mutations.create.mutateAsync({
      name: '套餐',
      priceMinor: 2999,
      currency: 'USD',
      billingCycle: 'MONTHLY',
    }),
  );
  expect(client.getQueryData(planKeys.detail(plan.id))).toMatchObject({
    status: 'DRAFT',
  });
  await act(() =>
    hook.result.current.mutations.update.mutateAsync({
      id: plan.id,
      body: { priceMinor: 3999 },
    }),
  );
  expect(client.getQueryData(planKeys.detail(plan.id))).toMatchObject({
    priceMinor: 3999,
  });
  await act(() => hook.result.current.mutations.publish.mutateAsync(plan.id));
  expect(client.getQueryData(planKeys.detail(plan.id))).toMatchObject({
    status: 'PUBLISHED',
  });
  expect(
    client.getQueryState([...planKeys.options(), 'published'])?.isInvalidated,
  ).toBe(true);
  await act(() => hook.result.current.mutations.archive.mutateAsync(plan.id));
  expect(client.getQueryData(planKeys.detail(plan.id))).toMatchObject({
    status: 'ARCHIVED',
  });
  await act(() => hook.result.current.mutations.remove.mutateAsync(plan.id));
  expect(client.getQueryData(planKeys.detail(plan.id))).toBeUndefined();
  expect(api.list.mock.calls.length).toBeGreaterThanOrEqual(6);
  expect(warn).not.toHaveBeenCalled();
  hook.unmount();
  client.clear();
});
it('successful write stays successful when refreshing lists fails', async () => {
  const { client, wrapper } = setup(),
    warn = vi.fn();
  api.list
    .mockResolvedValueOnce({ items: [plan], total: 1, page: 1, pageSize: 20 })
    .mockRejectedValue(new Error('refresh'));
  api.create.mockResolvedValue(plan);
  const hook = renderHook(
    () => ({
      list: usePlansQuery({}),
      mutation: usePlanMutations(warn).create,
    }),
    { wrapper },
  );
  await waitFor(() => expect(hook.result.current.list.isSuccess).toBe(true));
  await act(async () => {
    await expect(
      hook.result.current.mutation.mutateAsync({
        name: '套餐',
        priceMinor: 2999,
        currency: 'USD',
        billingCycle: 'MONTHLY',
      }),
    ).resolves.toEqual(plan);
  });
  expect(warn).toHaveBeenCalledOnce();
  expect(api.create).toHaveBeenCalledOnce();
  hook.unmount();
  client.clear();
});

it('late old detail cannot overwrite a successful update', async () => {
  const { client, wrapper } = setup();
  let resolveOld: ((value: Plan) => void) | undefined;
  api.get.mockImplementation(
    () =>
      new Promise<Plan>((resolve) => {
        resolveOld = resolve;
      }),
  );
  api.update.mockResolvedValue({ ...plan, name: '最新套餐' });
  const hook = renderHook(
    () => ({
      detail: usePlanQuery(plan.id),
      mutations: usePlanMutations(vi.fn()),
    }),
    { wrapper },
  );
  await waitFor(() => expect(api.get).toHaveBeenCalledOnce());
  await act(() =>
    hook.result.current.mutations.update.mutateAsync({
      id: plan.id,
      body: { name: '最新套餐' },
    }),
  );
  await act(async () => {
    resolveOld?.(plan);
    await Promise.resolve();
  });
  expect(client.getQueryData(planKeys.detail(plan.id))).toMatchObject({
    name: '最新套餐',
  });
  await waitFor(() =>
    expect(hook.result.current.detail.data?.name).toBe('最新套餐'),
  );
  hook.unmount();
  client.clear();
});
