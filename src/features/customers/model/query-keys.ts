import { normalizeQuery } from '@/shared/api/query';
import type { CustomerQuery } from '@/shared/api/types';
export const customerKeys = {
  all: ['customers'] as const,
  lists: () => ['customers', 'lists'] as const,
  list: (query: CustomerQuery = {}) =>
    ['customers', 'lists', normalizeQuery(query)] as const,
  details: () => ['customers', 'details'] as const,
  detail: (id: string) => ['customers', 'details', id] as const,
  options: () => ['customers', 'options'] as const,
};
