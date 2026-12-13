import { beforeEach, afterEach, expect, it } from 'vitest';
import { contractHarness, planId, newPlan } from './support';
import type { components } from '../../contracts/generated/api';
type Plan = components['schemas']['Plan'];
type Page = components['schemas']['PlanPage'];
let h: ReturnType<typeof contractHarness>;
beforeEach(() => {
  h = contractHarness();
  h.start();
});
afterEach(() => {
  h.close();
});
it('CT-PLN-001 list filters status and billing cycle', async () => {
  expect((await h.call<Page>('GET', 'plans')).data.total).toBe(6);
  const { data } = await h.call<Page>(
    'GET',
    'plans?status=PUBLISHED&billingCycle=MONTHLY',
  );
  expect(data.total).toBe(2);
  expect(
    data.items.every(
      (p) => p.status === 'PUBLISHED' && p.billingCycle === 'MONTHLY',
    ),
  ).toBe(true);
});
it('CT-PLN-002 get detail', async () => {
  expect((await h.call<Plan>('GET', `plans/${planId()}`)).data.id).toBe(
    planId(),
  );
});
it('CT-PLN-003 create draft and retain side effect', async () => {
  const { response, data } = await h.call<Plan>('POST', 'plans', newPlan());
  expect(response.status).toBe(201);
  expect(data.status).toBe('DRAFT');
  expect((await h.call<Plan>('GET', `plans/${data.id}`)).data.priceMinor).toBe(
    2999,
  );
});
it.each([
  ['CT-PLN-004', { priceMinor: -1 }],
  ['CT-PLN-005', { priceMinor: 29.99 }],
  ['CT-PLN-006', { billingCycle: 'WEEKLY' }],
])('%s rejects invalid create', async (_id, fields) => {
  expect(
    (await h.call('POST', 'plans', { ...newPlan(), ...fields })).response
      .status,
  ).toBe(400);
});
it('CT-PLN-007 edit draft', async () => {
  expect(
    (await h.call<Plan>('PATCH', `plans/${planId()}`, { name: 'Edited plan' }))
      .data.name,
  ).toBe('Edited plan');
});
it('CT-PLN-008 publish draft', async () => {
  expect(
    (await h.call<Plan>('POST', `plans/${planId()}/publish`)).data.status,
  ).toBe('PUBLISHED');
});
it('CT-PLN-009 repeated publish rejected', async () => {
  expect(
    (await h.call('POST', `plans/${planId(3)}/publish`)).response.status,
  ).toBe(409);
});
it('CT-PLN-010 published price can change', async () => {
  expect(
    (await h.call<Plan>('PATCH', `plans/${planId(3)}`, { priceMinor: 4000 }))
      .data.priceMinor,
  ).toBe(4000);
});
it('CT-PLN-011 published billing cycle locked', async () => {
  expect(
    (await h.call('PATCH', `plans/${planId(3)}`, { billingCycle: 'YEARLY' }))
      .response.status,
  ).toBe(409);
});
it('CT-PLN-012 cannot delete published', async () => {
  expect((await h.call('DELETE', `plans/${planId(3)}`)).response.status).toBe(
    409,
  );
  expect((await h.call('GET', `plans/${planId(3)}`)).response.status).toBe(200);
});
it('CT-PLN-013 archive published', async () => {
  expect(
    (await h.call<Plan>('POST', `plans/${planId(3)}/archive`)).data.status,
  ).toBe('ARCHIVED');
});
it('CT-PLN-014 cannot archive draft', async () => {
  expect(
    (await h.call('POST', `plans/${planId()}/archive`)).response.status,
  ).toBe(409);
});
it('CT-PLN-015 cannot edit archived', async () => {
  expect(
    (await h.call('PATCH', `plans/${planId(6)}`, { name: 'Attempted edit' }))
      .response.status,
  ).toBe(409);
});
it('CT-PLN-016 cannot republish archived', async () => {
  expect(
    (await h.call('POST', `plans/${planId(6)}/publish`)).response.status,
  ).toBe(409);
});
it('CT-PLN-017 delete draft', async () => {
  expect((await h.call('DELETE', `plans/${planId()}`)).response.status).toBe(
    204,
  );
});
it('CT-PLN-018 delete archived', async () => {
  expect((await h.call('DELETE', `plans/${planId(6)}`)).response.status).toBe(
    204,
  );
});
it.each([
  { features: Array.from({ length: 21 }, () => 'Extra') },
  { features: ['a'.repeat(101)] },
  { currency: 'EUR' },
  { status: 'PUBLISHED' },
  { priceMinor: Number.MAX_SAFE_INTEGER + 1 },
])('rejects invalid plan boundaries %j', async (fields) => {
  expect(
    (await h.call('POST', 'plans', { ...newPlan(), ...fields })).response
      .status,
  ).toBe(400);
});
it('accepts zero price and twenty bounded features', async () => {
  expect(
    (
      await h.call('POST', 'plans', {
        ...newPlan(),
        priceMinor: 0,
        features: Array.from({ length: 20 }, (_, i) => 'Feature ' + i),
      })
    ).response.status,
  ).toBe(201);
});
it('archived archive is illegal, draft cycle edit is legal and same published cycle is not a change', async () => {
  expect(
    (await h.call('POST', `plans/${planId(6)}/archive`)).response.status,
  ).toBe(409);
  expect(
    (
      await h.call<Plan>('PATCH', `plans/${planId()}`, {
        billingCycle: 'YEARLY',
      })
    ).data.billingCycle,
  ).toBe('YEARLY');
  expect(
    (await h.call('PATCH', `plans/${planId(3)}`, { billingCycle: 'MONTHLY' }))
      .response.status,
  ).toBe(200);
});
it('command endpoints reject body/status injection without transitioning', async () => {
  expect(
    (await h.call('POST', `plans/${planId()}/publish`, { status: 'PUBLISHED' }))
      .response.status,
  ).toBe(400);
  expect((await h.call<Plan>('GET', `plans/${planId()}`)).data.status).toBe(
    'DRAFT',
  );
});
it.each([
  ['POST', 3, '/publish', undefined, 'PLAN_INVALID_TRANSITION'],
  ['POST', 1, '/archive', undefined, 'PLAN_INVALID_TRANSITION'],
  ['POST', 6, '/publish', undefined, 'PLAN_INVALID_TRANSITION'],
  ['POST', 6, '/archive', undefined, 'PLAN_INVALID_TRANSITION'],
  ['PATCH', 3, '', { billingCycle: 'YEARLY' }, 'PLAN_BILLING_CYCLE_LOCKED'],
  ['PATCH', 6, '', { name: 'Forbidden edit' }, 'PLAN_UPDATE_FORBIDDEN'],
  ['DELETE', 3, '', undefined, 'PLAN_DELETE_FORBIDDEN'],
])(
  'business error code and unchanged data: %s %s%s',
  async (method, n, suffix, body, code) => {
    const before = h.runtime.store.read();
    const { response, data } = await h.call<{ code: string }>(
      method,
      `plans/${planId(n)}${suffix}`,
      body,
    );
    expect(response.status).toBe(409);
    expect(data.code).toBe(code);
    expect(h.runtime.store.read()).toEqual(before);
  },
);
