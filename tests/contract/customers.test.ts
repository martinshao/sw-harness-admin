import { beforeEach, afterEach, expect, it } from 'vitest';
import { contractHarness, customerId, newCustomer } from './support';
import type { components } from '../../contracts/generated/api';
type Customer = components['schemas']['Customer'];
type Page = components['schemas']['CustomerPage'];
type ErrorBody = components['schemas']['ApiError'];
let h: ReturnType<typeof contractHarness>;
beforeEach(() => {
  h = contractHarness();
  h.start();
});
afterEach(() => {
  h.close();
});
it('CT-CUS-001 default list', async () => {
  const { response, data } = await h.call<Page>('GET', 'customers');
  expect(response.status).toBe(200);
  expect(data).toMatchObject({ page: 1, pageSize: 20, total: 30 });
  expect(data.items).toHaveLength(20);
});
it('CT-CUS-002 paging is stable and non-overlapping', async () => {
  const a = (await h.call<Page>('GET', 'customers?page=1')).data;
  const b = (await h.call<Page>('GET', 'customers?page=2')).data;
  expect(b.items).toHaveLength(10);
  expect(a.items.some((x) => b.items.some((y) => x.id === y.id))).toBe(false);
});
it('CT-CUS-003 company name search only', async () => {
  const { data } = await h.call<Page>('GET', 'customers?keyword=Company%2001');
  expect(data.total).toBe(1);
  expect(data.items[0]?.name).toBe('Example Company 01');
  expect(
    (await h.call<Page>('GET', 'customers?keyword=contact1%40example.test'))
      .data.total,
  ).toBe(0);
});
it('CT-CUS-004 status filter', async () => {
  const { data } = await h.call<Page>('GET', 'customers?status=INACTIVE');
  expect(data.total).toBe(6);
  expect(data.items.every((x) => x.status === 'INACTIVE')).toBe(true);
});
it.each([
  'page=0',
  'page=foo',
  'pageSize=101',
  'pageSize=0',
  'status=active',
  'page=1&page=2',
])('CT-CUS-005 rejects invalid pagination/enum: %s', async (query) => {
  expect((await h.call('GET', `customers?${query}`)).response.status).toBe(400);
});
it('CT-CUS-006 existing customer detail', async () => {
  const { response, data } = await h.call<Customer>(
    'GET',
    `customers/${customerId()}`,
  );
  expect(response.status).toBe(200);
  expect(data.email).toBe('contact1@example.test');
});
it('CT-CUS-007 missing customer detail', async () => {
  expect(
    (await h.call('GET', `customers/${customerId(999)}`)).response.status,
  ).toBe(404);
});
it('CT-CUS-008 create and query actual write', async () => {
  const { response, data } = await h.call<Customer>(
    'POST',
    'customers',
    newCustomer(),
  );
  expect(response.status).toBe(201);
  expect(data.status).toBe('ACTIVE');
  expect(
    (await h.call<Page>('GET', 'customers?keyword=New%20Company')).data.items[0]
      ?.id,
  ).toBe(data.id);
});
it('CT-CUS-009 missing required field', async () => {
  expect(
    (await h.call('POST', 'customers', { name: 'Valid company' })).response
      .status,
  ).toBe(400);
});
it('CT-CUS-010 invalid email rejected with field errors', async () => {
  const { response, data } = await h.call<ErrorBody>('POST', 'customers', {
    ...newCustomer(),
    email: 'invalid',
  });
  expect(response.status).toBe(400);
  expect(data.fieldErrors?.some((x) => x.field.includes('email'))).toBe(true);
});
it('CT-CUS-011 duplicate email', async () => {
  expect(
    (
      await h.call('POST', 'customers', {
        ...newCustomer(),
        email: 'contact1@example.test',
      })
    ).response.status,
  ).toBe(409);
});
it('CT-CUS-012 duplicates normalize case and outer whitespace', async () => {
  expect(
    (
      await h.call('POST', 'customers', {
        ...newCustomer(),
        email: ' Contact1@Example.Test ',
      })
    ).response.status,
  ).toBe(409);
});
it('CT-CUS-013 patch is partial and persists', async () => {
  const { data } = await h.call<Customer>(
    'PATCH',
    `customers/${customerId()}`,
    { name: 'Updated Company' },
  );
  expect(data.email).toBe('contact1@example.test');
  expect(
    (await h.call<Customer>('GET', `customers/${customerId()}`)).data.name,
  ).toBe('Updated Company');
});
it('CT-CUS-014 same resource keeps own email', async () => {
  expect(
    (
      await h.call('PATCH', `customers/${customerId()}`, {
        email: ' Contact1@Example.Test ',
      })
    ).response.status,
  ).toBe(200);
});
it('CT-CUS-015 cannot take another customer email', async () => {
  expect(
    (
      await h.call('PATCH', `customers/${customerId()}`, {
        email: 'contact2@example.test',
      })
    ).response.status,
  ).toBe(409);
});
it('CT-CUS-016 status command does not edit profile', async () => {
  const { data } = await h.call<Customer>(
    'PATCH',
    `customers/${customerId()}/status`,
    { status: 'INACTIVE' },
  );
  expect(data.status).toBe('INACTIVE');
  expect(
    (await h.call('PATCH', `customers/${customerId()}`, { status: 'ACTIVE' }))
      .response.status,
  ).toBe(400);
});
it('CT-CUS-017 delete is 204 and resource disappears', async () => {
  const { response } = await h.call('DELETE', `customers/${customerId()}`);
  expect(response.status).toBe(204);
  expect(await response.text()).toBe('');
  expect(
    (await h.call('GET', `customers/${customerId()}`)).response.status,
  ).toBe(404);
});
it('CT-CUS-018 delete missing resource', async () => {
  expect(
    (await h.call('DELETE', `customers/${customerId(999)}`)).response.status,
  ).toBe(404);
});
it('PATCH null clears optional fields, omission preserves others', async () => {
  await h.call('PATCH', `customers/${customerId()}`, {
    phone: '1234',
    remark: 'Keep',
  });
  const { data } = await h.call<Customer>(
    'PATCH',
    `customers/${customerId()}`,
    { phone: null },
  );
  expect(data.phone).toBeNull();
  expect(data.remark).toBe('Keep');
});
it.each([
  { id: customerId() },
  { createdAt: '2026-01-01' },
  {},
  { name: '  ' },
  { phone: '1'.repeat(33) },
])('rejects generated, empty or invalid patch %j', async (body) => {
  expect(
    (await h.call('PATCH', `customers/${customerId()}`, body)).response.status,
  ).toBe(400);
});
it('deleting final item exposes truthful out-of-range pagination', async () => {
  for (let i = 21; i <= 30; i++)
    await h.call('DELETE', `customers/${customerId(i)}`);
  const { data } = await h.call<Page>('GET', 'customers?page=2');
  expect(data.total).toBe(20);
  expect(data.items).toEqual([]);
  expect(data.page).toBe(2);
});
it('invalid canonical email returns 400 without inserting or updating any record', async () => {
  const before = h.runtime.store.read();
  const create = await h.call('POST', 'customers', {
    ...newCustomer(),
    email: 'a@b..com',
  });
  expect(create.response.status).toBe(400);
  expect(h.runtime.store.read()).toEqual(before);
  const update = await h.call('PATCH', `customers/${customerId()}`, {
    email: 'a@b..com',
  });
  expect(update.response.status).toBe(400);
  expect(h.runtime.store.read()).toEqual(before);
});
