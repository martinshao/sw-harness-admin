import { test, expect } from '@playwright/test';
test('MSW starts before app, persists mutations across refresh, and really resets browser data', async ({
  page,
}) => {
  await page.goto('/customers');
  await expect(
    page.getByRole('heading', { name: '客户管理', level: 1 }),
  ).toBeVisible();
  expect(await page.locator('html').getAttribute('data-api-mode')).toBe('mock');
  const initial = await page.evaluate(
    async () => (await fetch('/api/v1/customers')).json() as Promise<unknown>,
  );
  expect(initial).toMatchObject({ total: 30, page: 1 });
  const created = await page.evaluate(async () => {
    const response = await fetch('/api/v1/customers', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Persistent Browser',
        contactName: 'Demo',
        email: 'browser@example.test',
      }),
    });
    return {
      status: response.status,
      body: (await response.json()) as unknown,
    };
  });
  expect(created).toMatchObject({
    status: 201,
    body: { name: 'Persistent Browser', status: 'ACTIVE' },
  });
  await page.reload();
  await expect(
    page.getByRole('heading', { name: '客户管理', level: 1 }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      async () =>
        (
          await fetch('/api/v1/customers?keyword=Persistent')
        ).json() as Promise<unknown>,
    ),
  ).toMatchObject({ total: 1 });
  await page.evaluate(() => window.__saasHubMock?.reset());
  expect(
    await page.evaluate(
      async () => (await fetch('/api/v1/customers')).json() as Promise<unknown>,
    ),
  ).toMatchObject({ total: 30 });
  expect(
    await page.evaluate(
      async () =>
        (
          await fetch('/api/v1/customers?keyword=Persistent')
        ).json() as Promise<unknown>,
    ),
  ).toMatchObject({ total: 0 });
});
test('explicit error and empty scenarios stay isolated; unknown API does not leak to a backend', async ({
  page,
}) => {
  await page.goto('/plans');
  await expect(
    page.getByRole('heading', { name: '套餐管理', level: 1 }),
  ).toBeVisible();
  await page.evaluate(() => window.__saasHubMock?.scenario('SERVER_ERROR'));
  expect(
    await page.evaluate(async () => (await fetch('/api/v1/plans')).status),
  ).toBe(500);
  await page.evaluate(() => window.__saasHubMock?.scenario('EMPTY'));
  expect(
    await page.evaluate(
      async () => (await fetch('/api/v1/plans')).json() as Promise<unknown>,
    ),
  ).toMatchObject({ total: 0, items: [] });
  await page.evaluate(() => window.__saasHubMock?.reset());
  expect(
    await page.evaluate(
      async () => (await fetch('/api/v1/plans')).json() as Promise<unknown>,
    ),
  ).toMatchObject({ total: 6 });
  expect(
    await page.evaluate(
      async () => (await fetch('/api/v1/not-defined')).status,
    ),
  ).toBe(500);
});
