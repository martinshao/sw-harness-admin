import { describe, expect, it } from 'vitest';
import {
  createPlanBody,
  initialPlanForm,
  planFormSchema,
  updatePlanBody,
} from './plan-form';
import { readPlanQuery, writePlanQuery } from './url-query';
import { formatPriceMinor, parsePriceMinor } from '@/shared/lib/money';
import type { Plan } from '@/shared/api/types';
const values = {
  ...initialPlanForm(),
  name: '测试套餐',
  priceInput: '29.99',
  featuresInput: ' 团队空间\n\nAPI支持 ',
};
const plan: Plan = {
  id: '20000000-0000-4000-8000-000000000001',
  ...createPlanBody(values),
  features: ['团队空间', 'API支持'],
  status: 'PUBLISHED',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};
describe('Plans domain changes, not customer copies', () => {
  it('maps decimal exactly and never injects status or published cycle into PATCH', () => {
    expect(createPlanBody(values)).toMatchObject({
      priceMinor: 2999,
      currency: 'USD',
      features: ['团队空间', 'API支持'],
      description: null,
    });
    expect(createPlanBody(values)).not.toHaveProperty('status');
    expect(updatePlanBody(values, plan)).not.toHaveProperty('billingCycle');
    expect(initialPlanForm(plan).priceInput).toBe('29.99');
  });
  it.each(['-1', 'NaN', '1e3', '0.001', '90071992547409.92'])(
    'rejects unsafe price %s',
    (price) => {
      expect(
        planFormSchema.safeParse({ ...values, priceInput: price }).success,
      ).toBe(false);
    },
  );
  it('accepts zero and maximum safe cents without floating-point loss', () => {
    expect(parsePriceMinor('0.00')).toBe(0);
    expect(parsePriceMinor('90071992547409.91')).toBe(Number.MAX_SAFE_INTEGER);
    expect(formatPriceMinor(Number.MAX_SAFE_INTEGER)).toBe(
      '$90071992547409.91',
    );
  });
  it.each([
    ['name', 1, false],
    ['name', 2, true],
    ['name', 50, true],
    ['name', 51, false],
    ['description', 500, true],
    ['description', 501, false],
  ] as const)('%s length %d', (field, size, valid) => {
    expect(
      planFormSchema.safeParse({ ...values, [field]: '字'.repeat(size) })
        .success,
    ).toBe(valid);
  });
  it('checks Unicode and features 0/20/21 and 100/101 limits', () => {
    for (const size of [0, 20, 21])
      expect(
        planFormSchema.safeParse({
          ...values,
          featuresInput: Array.from({ length: size }, () => '权益').join('\n'),
        }).success,
      ).toBe(size <= 20);
    expect(
      planFormSchema.safeParse({ ...values, featuresInput: '😀'.repeat(100) })
        .success,
    ).toBe(true);
    expect(
      planFormSchema.safeParse({ ...values, featuresInput: '字'.repeat(101) })
        .success,
    ).toBe(false);
  });
  it('normalizes invalid URLs and roundtrips every committed filter', () => {
    const p = new URLSearchParams(
      'keyword=Example&status=DRAFT&billingCycle=YEARLY&page=2&pageSize=1&sortOrder=asc',
    );
    expect(writePlanQuery(readPlanQuery(p)).toString()).toBe(p.toString());
    expect(
      readPlanQuery(
        new URLSearchParams(
          'page=-1&pageSize=101&status=ACTIVE&billingCycle=NEVER&sortBy=priceMinor',
        ),
      ),
    ).toEqual({
      page: 1,
      pageSize: 20,
      keyword: '',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
  });
});
