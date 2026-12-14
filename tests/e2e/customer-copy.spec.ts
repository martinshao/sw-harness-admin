import { test, expect } from '@playwright/test';
test('P7 increment copies current detail email without changing the list URL', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/customers?keyword=Example+Company+01');
  await page
    .getByRole('button', { name: 'Example Company 01', exact: true })
    .click();
  await expect(page.getByRole('dialog')).toContainText('contact1@example.test');
  await page.getByRole('button', { name: '复制客户邮箱', exact: true }).click();
  await expect(page.getByText('邮箱已复制')).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'contact1@example.test',
  );
  await page.getByRole('button', { name: '关闭', exact: true }).click();
  await expect(page).toHaveURL(/keyword=Example\+Company\+01/);
});
