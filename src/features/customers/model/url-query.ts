import type { CustomerQuery } from '@/shared/api/types';
import { normalizeQuery } from '@/shared/api/query';
const integer = (value: string | null, fallback: number, max: number) =>
  value &&
  /^\d+$/.test(value) &&
  Number.isSafeInteger(Number(value)) &&
  Number(value) >= 1 &&
  Number(value) <= max
    ? Number(value)
    : fallback;
export function readCustomerQuery(params: URLSearchParams) {
  const status = params.get('status');
  return normalizeQuery<CustomerQuery>({
    page: integer(params.get('page'), 1, Number.MAX_SAFE_INTEGER),
    pageSize: integer(params.get('pageSize'), 20, 100),
    keyword: Array.from(params.get('keyword')?.trim() ?? '')
      .slice(0, 100)
      .join(''),
    ...(status === 'ACTIVE' || status === 'INACTIVE' ? { status } : {}),
    sortBy: 'createdAt',
    sortOrder: params.get('sortOrder') === 'asc' ? 'asc' : 'desc',
  });
}
export function writeCustomerQuery(query: CustomerQuery) {
  const value = normalizeQuery(query);
  const params = new URLSearchParams();
  if (value.keyword) params.set('keyword', value.keyword);
  if (value.status) params.set('status', value.status);
  if (value.page !== 1) params.set('page', String(value.page));
  if (value.pageSize !== 20) params.set('pageSize', String(value.pageSize));
  if (value.sortOrder !== 'desc') params.set('sortOrder', value.sortOrder);
  return params;
}
export function lastCustomerPage(total: number, pageSize: number) {
  return Math.max(1, Math.ceil(total / pageSize));
}
