import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, expect, it, vi } from 'vitest';
import type { Customer } from '@/shared/api/types';
import { customerKeys } from '@/features/customers/model/query-keys';
import {
  useCustomerMutations,
  useCustomersQuery,
} from '@/features/customers/hooks/use-customers';
import { createTestQueryClient } from '../utils/create-test-query-client';
const api = vi.hoisted(() => ({
  list: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  status: vi.fn(),
  remove: vi.fn(),
}));
vi.mock('@/features/customers/api/customers.api', () => ({
  createCustomersApi: () => api,
}));
const customer: Customer = {
  id: '10000000-0000-4000-8000-000000000001',
  name: '公司名称',
  contactName: '联系人',
  email: 'cache@example.test',
  phone: null,
  remark: null,
  status: 'ACTIVE',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
beforeEach(() => {
  Object.values(api).forEach((mock) => mock.mockReset());
});
function setup() {
  const client = createTestQueryClient();
  // Keep unobserved detail entries for assertions; each test clears its client.
  client.setQueryDefaults(customerKeys.details(), { gcTime: Infinity });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}
it('create/edit/status refresh lists and write the canonical detail; delete removes it', async () => {
  const { client, wrapper } = setup();
  const warn = vi.fn();
  api.list.mockResolvedValue({
    items: [customer],
    total: 1,
    page: 1,
    pageSize: 20,
  });
  api.create.mockResolvedValue(customer);
  api.update.mockResolvedValue({ ...customer, name: '更新公司' });
  api.status.mockResolvedValue({ ...customer, status: 'INACTIVE' });
  api.remove.mockResolvedValue(undefined);
  const hook = renderHook(
    () => ({
      list: useCustomersQuery({}),
      mutations: useCustomerMutations(warn),
    }),
    { wrapper },
  );
  await waitFor(() => expect(hook.result.current.list.isSuccess).toBe(true));
  await act(() =>
    hook.result.current.mutations.create.mutateAsync({
      name: customer.name,
      contactName: customer.contactName,
      email: customer.email,
    }),
  );
  expect(client.getQueryData(customerKeys.detail(customer.id))).toEqual(
    customer,
  );
  await act(() =>
    hook.result.current.mutations.update.mutateAsync({
      id: customer.id,
      body: { name: '更新公司' },
    }),
  );
  expect(client.getQueryData(customerKeys.detail(customer.id))).toMatchObject({
    name: '更新公司',
  });
  await act(() =>
    hook.result.current.mutations.status.mutateAsync({
      id: customer.id,
      status: 'INACTIVE',
    }),
  );
  expect(client.getQueryData(customerKeys.detail(customer.id))).toMatchObject({
    status: 'INACTIVE',
  });
  await act(() =>
    hook.result.current.mutations.remove.mutateAsync(customer.id),
  );
  expect(client.getQueryData(customerKeys.detail(customer.id))).toBeUndefined();
  expect(api.list.mock.calls.length).toBeGreaterThanOrEqual(5);
  expect(warn).not.toHaveBeenCalled();
  hook.unmount();
  client.clear();
});
it('does not reject a successful write when the follow-up list refresh fails', async () => {
  const { client, wrapper } = setup();
  const warn = vi.fn();
  api.list
    .mockResolvedValueOnce({
      items: [customer],
      total: 1,
      page: 1,
      pageSize: 20,
    })
    .mockRejectedValue(new Error('refresh failed'));
  api.create.mockResolvedValue(customer);
  const hook = renderHook(
    () => ({
      list: useCustomersQuery({}),
      mutation: useCustomerMutations(warn).create,
    }),
    { wrapper },
  );
  await waitFor(() => expect(hook.result.current.list.isSuccess).toBe(true));
  await act(async () => {
    await expect(
      hook.result.current.mutation.mutateAsync({
        name: customer.name,
        contactName: customer.contactName,
        email: customer.email,
      }),
    ).resolves.toEqual(customer);
  });
  expect(warn).toHaveBeenCalledTimes(1);
  expect(client.getQueryData(customerKeys.detail(customer.id))).toEqual(
    customer,
  );
  expect(api.create).toHaveBeenCalledTimes(1);
  hook.unmount();
  client.clear();
});
