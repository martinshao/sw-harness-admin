import type { PlanQuery } from '@/shared/api/types';
import { normalizeQuery } from '@/shared/api/query';
const number = (value: string | null, fallback: number, max: number) =>
  value &&
  /^\d+$/.test(value) &&
  Number.isSafeInteger(Number(value)) &&
  Number(value) > 0 &&
  Number(value) <= max
    ? Number(value)
    : fallback;
export function readPlanQuery(params: URLSearchParams) {
  const status = params.get('status'),
    cycle = params.get('billingCycle');
  return normalizeQuery<PlanQuery>({
    page: number(params.get('page'), 1, Number.MAX_SAFE_INTEGER),
    pageSize: number(params.get('pageSize'), 20, 100),
    keyword: Array.from(params.get('keyword')?.trim() ?? '')
      .slice(0, 100)
      .join(''),
    sortBy: 'createdAt',
    sortOrder: params.get('sortOrder') === 'asc' ? 'asc' : 'desc',
    ...(status === 'DRAFT' || status === 'PUBLISHED' || status === 'ARCHIVED'
      ? { status }
      : {}),
    ...(cycle === 'MONTHLY' || cycle === 'YEARLY'
      ? { billingCycle: cycle }
      : {}),
  });
}
export function writePlanQuery(query: PlanQuery) {
  const value = normalizeQuery(query),
    params = new URLSearchParams();
  if (value.keyword) params.set('keyword', value.keyword);
  if (value.status) params.set('status', value.status);
  if (value.billingCycle) params.set('billingCycle', value.billingCycle);
  if (value.page !== 1) params.set('page', String(value.page));
  if (value.pageSize !== 20) params.set('pageSize', String(value.pageSize));
  if (value.sortOrder === 'asc') params.set('sortOrder', 'asc');
  return params;
}
