import { normalizeQuery } from '@/shared/api/query';
import type { PlanQuery } from '@/shared/api/types';
export const planKeys = {
  all: ['plans'] as const,
  lists: () => ['plans', 'lists'] as const,
  list: (query: PlanQuery = {}) =>
    ['plans', 'lists', normalizeQuery(query)] as const,
  details: () => ['plans', 'details'] as const,
  detail: (id: string) => ['plans', 'details', id] as const,
  options: () => ['plans', 'options'] as const,
};
