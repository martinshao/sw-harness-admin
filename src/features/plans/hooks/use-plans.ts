import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type {
  Plan,
  PlanCreate,
  PlanQuery,
  PlanUpdate,
} from '@/shared/api/types';
import { createPlansApi } from '../api/plans.api';
import { planKeys } from '../model/query-keys';
const api = createPlansApi();
export function usePlansQuery(query: PlanQuery) {
  return useQuery({
    queryKey: planKeys.list(query),
    queryFn: ({ signal }) => api.list(query, signal),
    placeholderData: keepPreviousData,
  });
}
export function usePlanQuery(id: string | null) {
  return useQuery({
    queryKey: planKeys.detail(id ?? ''),
    queryFn: ({ signal }) => api.get(id ?? '', signal),
    enabled: id !== null,
  });
}
export function usePlanMutations(onRefreshFailure: () => void) {
  const client = useQueryClient();
  const refresh = async () => {
    try {
      await Promise.all([
        client.invalidateQueries(
          { queryKey: planKeys.lists() },
          { throwOnError: true },
        ),
        client.invalidateQueries(
          { queryKey: planKeys.options() },
          { throwOnError: true },
        ),
      ]);
    } catch {
      onRefreshFailure();
    }
  };
  const saved = async (plan: Plan) => {
    await client.cancelQueries({
      queryKey: planKeys.detail(plan.id),
      exact: true,
    });
    client.setQueryData(planKeys.detail(plan.id), plan);
    await refresh();
  };
  const create = useMutation({
    mutationFn: (body: PlanCreate) => api.create(body),
    onSuccess: saved,
    retry: false,
  });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: PlanUpdate }) =>
      api.update(id, body),
    onSuccess: saved,
    retry: false,
  });
  const publish = useMutation({
    mutationFn: api.publish,
    onSuccess: saved,
    retry: false,
  });
  const archive = useMutation({
    mutationFn: api.archive,
    onSuccess: saved,
    retry: false,
  });
  const remove = useMutation({
    mutationFn: api.remove,
    onSuccess: async (_data, id) => {
      await client.cancelQueries({
        queryKey: planKeys.detail(id),
        exact: true,
      });
      client.removeQueries({ queryKey: planKeys.detail(id), exact: true });
      await refresh();
    },
    retry: false,
  });
  return { create, update, publish, archive, remove };
}
