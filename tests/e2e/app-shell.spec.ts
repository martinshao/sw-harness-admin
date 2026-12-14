import { test, expect } from '@playwright/test';
test('P1-T06/T08: Chromium navigation, refresh and 404 recovery', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveURL(/\/customers$/);
  await expect(
    page.getByRole('heading', { name: '客户管理', level: 1 }),
  ).toBeVisible();
  await page.getByRole('link', { name: '套餐管理', exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole('heading', { name: '套餐管理', level: 1 }),
  ).toBeVisible();
  await page.goto('/not-found');
  await expect(page.getByText('您访问的页面不存在')).toBeVisible();
  await page.getByRole('link', { name: '返回客户管理' }).click();
  await expect(page).toHaveURL(/\/customers$/);
  expect(errors).toEqual([]);
});
test('keyboard skip navigation and narrow viewport remain usable', async ({
  page,
}) => {
  await page.goto('/customers');
  await expect(
    page.getByRole('heading', { name: '客户管理', level: 1 }),
  ).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '跳转到内容' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(
    page.getByRole('heading', { name: '客户管理', level: 1 }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
