import type { Customer, Plan } from '@/shared/api/types';
export interface MockData {
  customers: Customer[];
  plans: Plan[];
}
export function createSeed(): MockData {
  const createdAt = '2026-01-01T00:00:00.000Z';
  const customers: Customer[] = Array.from({ length: 30 }, (_, i) => ({
    id: '10000000-0000-4000-8000-' + String(i + 1).padStart(12, '0'),
    name: 'Example Company ' + String(i + 1).padStart(2, '0'),
    contactName: 'Contact ' + String(i + 1),
    email: `contact${i + 1}@example.test`,
    phone: null,
    remark: null,
    status: i < 24 ? 'ACTIVE' : 'INACTIVE',
    createdAt,
    updatedAt: createdAt,
  }));
  const plans: Plan[] = Array.from({ length: 6 }, (_, i) => ({
    id: '20000000-0000-4000-8000-' + String(i + 1).padStart(12, '0'),
    name: 'Example Plan ' + String(i + 1),
    description: null,
    priceMinor: (i + 1) * 999,
    currency: 'USD',
    billingCycle: i % 2 ? 'YEARLY' : 'MONTHLY',
    features: ['Team workspace'],
    status: i < 2 ? 'DRAFT' : i < 5 ? 'PUBLISHED' : 'ARCHIVED',
    createdAt,
    updatedAt: createdAt,
  }));
  return { customers, plans };
}
