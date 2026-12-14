import { describe, expect, it } from 'vitest';
import {
  customerFormSchema,
  createCustomerBody,
  updateCustomerBody,
  emptyCustomerForm,
} from './customer-form';
import {
  readCustomerQuery,
  writeCustomerQuery,
  lastCustomerPage,
} from './url-query';
const valid = {
  ...emptyCustomerForm,
  name: '公司',
  contactName: '张',
  email: ' User@Example.test ',
};
describe('Customer form contract boundaries', () => {
  it('normalizes email, clears optional fields with null and strips status from edit', () => {
    expect(createCustomerBody(valid)).toMatchObject({
      email: 'user@example.test',
      status: 'ACTIVE',
      phone: null,
      remark: null,
    });
    expect(updateCustomerBody(valid)).not.toHaveProperty('status');
  });
  it.each([
    ['name', 1, false],
    ['name', 2, true],
    ['name', 100, true],
    ['name', 101, false],
    ['contactName', 0, false],
    ['contactName', 1, true],
    ['contactName', 50, true],
    ['contactName', 51, false],
    ['phone', 32, true],
    ['phone', 33, false],
    ['remark', 500, true],
    ['remark', 501, false],
  ] as const)('%s length %d => %s', (field, length, success) => {
    expect(
      customerFormSchema.safeParse({ ...valid, [field]: '字'.repeat(length) })
        .success,
    ).toBe(success);
  });
  it('counts unicode code points and rejects invalid email/status', () => {
    expect(
      customerFormSchema.safeParse({ ...valid, name: '😀'.repeat(100) })
        .success,
    ).toBe(true);
    for (const email of ['', 'bad', 'a@b..com'])
      expect(customerFormSchema.safeParse({ ...valid, email }).success).toBe(
        false,
      );
    expect(
      customerFormSchema.safeParse({ ...valid, status: 'DELETED' }).success,
    ).toBe(false);
  });
});
describe('Customer URL state', () => {
  it('canonicalizes invalid ranges, enum and unknown parameters', () => {
    const query = readCustomerQuery(
      new URLSearchParams(
        'page=-1&pageSize=101&status=wrong&sortBy=name&keyword=%20公司%20&junk=x',
      ),
    );
    expect(query).toMatchObject({
      page: 1,
      pageSize: 20,
      keyword: '公司',
      sortBy: 'createdAt',
      sortOrder: 'desc',
    });
    expect(writeCustomerQuery(query).toString()).toBe(
      'keyword=%E5%85%AC%E5%8F%B8',
    );
  });
  it('roundtrips committed filters/sort/page and computes deletion recovery', () => {
    const params = new URLSearchParams(
      'keyword=Example&status=INACTIVE&page=3&pageSize=10&sortOrder=asc',
    );
    expect(writeCustomerQuery(readCustomerQuery(params)).toString()).toBe(
      params.toString(),
    );
    expect(lastCustomerPage(20, 20)).toBe(1);
    expect(lastCustomerPage(21, 20)).toBe(2);
    expect(lastCustomerPage(0, 20)).toBe(1);
    expect(
      readCustomerQuery(new URLSearchParams('page=9007199254740993&pageSize=0'))
        .page,
    ).toBe(1);
  });
});

it('enforces email 254-character and URL keyword 100-codepoint limits', () => {
  expect(
    customerFormSchema.safeParse({
      ...valid,
      email: 'x'.repeat(242) + '@example.test',
    }).success,
  ).toBe(false);
  expect(
    readCustomerQuery(new URLSearchParams({ keyword: '字'.repeat(101) }))
      .keyword,
  ).toHaveLength(100);
});
