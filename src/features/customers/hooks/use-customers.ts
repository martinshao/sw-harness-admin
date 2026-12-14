import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';
import { createCustomersApi } from '../api/customers.api';
import { customerKeys } from '../model/query-keys';
import type {
  Customer,
  CustomerCreate,
  CustomerUpdate,
  CustomerQuery,
} from '@/shared/api/types';
const api = createCustomersApi();
export function useCustomersQuery(query: CustomerQuery) {
  return useQuery({
    queryKey: customerKeys.list(query),
    queryFn: ({ signal }) => api.list(query, signal),
    placeholderData: keepPreviousData,
  });
}
export function useCustomerQuery(id: string | null) {
  return useQuery({
    queryKey: customerKeys.detail(id ?? ''),
    queryFn: ({ signal }) => api.get(id ?? '', signal),
    enabled: id !== null,
  });
}
export function useCustomerMutations(onRefreshFailure: () => void) {
  const client = useQueryClient();
  const refresh = async () => {
    try {
      await Promise.all([
        client.invalidateQueries(
          { queryKey: customerKeys.lists() },
          { throwOnError: true },
        ),
        client.invalidateQueries(
          { queryKey: customerKeys.options() },
          { throwOnError: true },
        ),
      ]);
    } catch {
      onRefreshFailure();
    }
  };
  const saved = async (customer: Customer) => {
    await client.cancelQueries({
      queryKey: customerKeys.detail(customer.id),
      exact: true,
    });
    client.setQueryData(customerKeys.detail(customer.id), customer);
    await refresh();
  };
  const create = useMutation({
    mutationFn: (body: CustomerCreate) => api.create(body),
    onSuccess: saved,
    retry: false,
  });
  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: CustomerUpdate }) =>
      api.update(id, body),
    onSuccess: saved,
    retry: false,
  });
  const status = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Customer['status'] }) =>
      api.status(id, status),
    onSuccess: saved,
    retry: false,
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.remove(id),
    onSuccess: async (_data, id) => {
      await client.cancelQueries({
        queryKey: customerKeys.detail(id),
        exact: true,
      });
      client.removeQueries({ queryKey: customerKeys.detail(id), exact: true });
      await refresh();
    },
    retry: false,
  });
  return { create, update, status, remove };
}
