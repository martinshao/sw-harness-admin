import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api-error';
export function shouldRetryQuery(count: number, error: unknown): boolean {
  return (
    count < 1 &&
    error instanceof ApiError &&
    (error.kind === 'network' ||
      (error.kind === 'http' && (error.status ?? 0) >= 500))
  );
}
export function createApiQueryClient(test = false) {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30000,
        gcTime: test ? 0 : 300000,
        retry: test ? false : shouldRetryQuery,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  });
}
interface BaseListQuery {
  page?: number;
  pageSize?: number;
  keyword?: string;
  sortBy?: 'createdAt';
  sortOrder?: 'asc' | 'desc';
}
export function normalizeQuery<T extends BaseListQuery>(
  params: T,
): T & Required<BaseListQuery> {
  return {
    ...params,
    page: params.page ?? 1,
    pageSize: params.pageSize ?? 20,
    keyword: params.keyword?.trim() ?? '',
    sortBy: params.sortBy ?? 'createdAt',
    sortOrder: params.sortOrder ?? 'desc',
  };
}
