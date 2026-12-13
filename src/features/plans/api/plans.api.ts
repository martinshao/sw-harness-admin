import { apiClient } from '@/shared/api/default-client';
import { requireData } from '@/shared/api/client';
import { normalizeQuery } from '@/shared/api/query';
import type { PlanCreate, PlanUpdate, PlanQuery } from '@/shared/api/types';
export function createPlansApi(client = apiClient) {
  return {
    list: async (query: PlanQuery = {}, signal?: AbortSignal) =>
      requireData(
        await client.GET('/plans', {
          params: { query: normalizeQuery(query) },
          ...(signal ? { signal } : {}),
        }),
      ),
    get: async (id: string, signal?: AbortSignal) =>
      requireData(
        await client.GET('/plans/{id}', {
          params: { path: { id } },
          ...(signal ? { signal } : {}),
        }),
      ),
    create: async (body: PlanCreate) =>
      requireData(await client.POST('/plans', { body })),
    update: async (id: string, body: PlanUpdate) =>
      requireData(
        await client.PATCH('/plans/{id}', { params: { path: { id } }, body }),
      ),
    publish: async (id: string) =>
      requireData(
        await client.POST('/plans/{id}/publish', { params: { path: { id } } }),
      ),
    archive: async (id: string) =>
      requireData(
        await client.POST('/plans/{id}/archive', { params: { path: { id } } }),
      ),
    remove: async (id: string) => {
      await client.DELETE('/plans/{id}', { params: { path: { id } } });
    },
  };
}
