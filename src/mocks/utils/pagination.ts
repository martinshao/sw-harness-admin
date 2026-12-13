export interface ListQuery {
  page?: number;
  pageSize?: number;
  keyword?: string;
  status?: string;
  billingCycle?: string;
  sortOrder?: 'asc' | 'desc';
  sortBy?: string;
}
export function paginate<
  T extends {
    id: string;
    name: string;
    status: string;
    createdAt: string;
    billingCycle?: string;
  },
>(items: T[], query: ListQuery) {
  const { page = 1, pageSize = 20, sortOrder = 'desc' } = query;
  const keyword = (query.keyword ?? '').trim().toLowerCase();
  const filtered = items.filter(
    (item) =>
      item.name.toLowerCase().includes(keyword) &&
      (!query.status || item.status === query.status) &&
      (!query.billingCycle || item.billingCycle === query.billingCycle),
  );
  filtered.sort(
    (a, b) =>
      (a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)) *
      (sortOrder === 'asc' ? 1 : -1),
  );
  return {
    items: filtered.slice((page - 1) * pageSize, page * pageSize),
    total: filtered.length,
    page,
    pageSize,
  };
}
