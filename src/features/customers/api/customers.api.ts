import { apiClient } from '@/shared/api/default-client';
import { requireData } from '@/shared/api/client';
import { normalizeQuery } from '@/shared/api/query';
import type {
  CustomerCreate,
  CustomerUpdate,
  CustomerQuery,
  Customer,
} from '@/shared/api/types';
export function createCustomersApi(client = apiClient) {
  return {
    list: async (query: CustomerQuery = {}, signal?: AbortSignal) =>
      requireData(
        await client.GET('/customers', {
          params: { query: normalizeQuery(query) },
          ...(signal ? { signal } : {}),
        }),
      ),
    get: async (id: string, signal?: AbortSignal) =>
      requireData(
        await client.GET('/customers/{id}', {
          params: { path: { id } },
          ...(signal ? { signal } : {}),
        }),
      ),
    create: async (body: CustomerCreate) =>
      requireData(await client.POST('/customers', { body })),
    update: async (id: string, body: CustomerUpdate) =>
      requireData(
        await client.PATCH('/customers/{id}', {
          params: { path: { id } },
          body,
        }),
      ),
    status: async (id: string, status: Customer['status']) =>
      requireData(
        await client.PATCH('/customers/{id}/status', {
          params: { path: { id } },
          body: { status },
        }),
      ),
    remove: async (id: string) => {
      await client.DELETE('/customers/{id}', { params: { path: { id } } });
    },
  };
}
