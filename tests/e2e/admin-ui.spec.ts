import { test, expect } from '@playwright/test';
test('desktop navigation collapse, workspace query memory, filter draft and density', async ({
  page,
}) => {
  await page.goto('/customers?keyword=Example+Company+01');
  await expect(page.getByText('共 1 位客户')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: '客户列表', level: 2 }),
  ).toBeVisible();
  await page.getByRole('button', { name: '收起侧栏', exact: true }).click();
  await expect(page.locator('.sidebar')).toHaveCSS('width', '64px');
  await page.getByRole('button', { name: '展开侧栏', exact: true }).click();
  await expect(page.locator('.sidebar')).toHaveCSS('width', '208px');
  await page.getByRole('link', { name: '套餐管理工作区', exact: true }).click();
  await expect(page).toHaveURL(/\/plans$/);
  await page.getByRole('link', { name: '客户管理工作区', exact: true }).click();
  await expect(page).toHaveURL(/keyword=Example\+Company\+01/);
  await page
    .getByLabel('企业名称搜索', { exact: true })
    .fill('未提交的筛选草稿');
  await page.getByRole('button', { name: '收起筛选', exact: true }).click();
  await expect(page.getByLabel('企业名称搜索', { exact: true })).toBeHidden();
  await expect(page).toHaveURL(/keyword=Example\+Company\+01/);
  await page.getByRole('button', { name: '展开筛选', exact: true }).click();
  await expect(page.getByLabel('企业名称搜索', { exact: true })).toHaveValue(
    '未提交的筛选草稿',
  );
  const firstRow = page.locator('tbody tr[data-row-key]').first();
  const compactHeight = await firstRow.evaluate(
    (element) => element.getBoundingClientRect().height,
  );
  await page
    .getByRole('button', { name: '切换为舒适密度', exact: true })
    .click();
  await expect
    .poll(() =>
      firstRow.evaluate((element) => element.getBoundingClientRect().height),
    )
    .toBeGreaterThan(compactHeight);
  await expect(page).toHaveURL(/keyword=Example\+Company\+01/);
  await page
    .getByRole('button', { name: '切换为紧凑密度', exact: true })
    .click();
  await expect
    .poll(() =>
      firstRow.evaluate((element) => element.getBoundingClientRect().height),
    )
    .toBe(compactHeight);
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(page.getByText('共 30 位客户')).toBeVisible();
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
  await page.screenshot({
    path: 'test-results/ui-customers-desktop.png',
    fullPage: true,
  });
  await page.getByRole('link', { name: '套餐管理工作区', exact: true }).click();
  await expect(page.getByText('共 6 个套餐')).toBeVisible();
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
  await page.screenshot({
    path: 'test-results/ui-plans-desktop.png',
    fullPage: true,
  });
});
test('mobile drawer is keyboard accessible, closes after navigation and restores focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/customers');
  await expect(page.getByText('共 30 位客户')).toBeVisible();
  const toggle = page.getByRole('button', {
    name: '打开导航菜单',
    exact: true,
  });
  await toggle.focus();
  await page.keyboard.press('Enter');
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  await expect(
    drawer.getByRole('link', { name: '套餐管理', exact: true }),
  ).toBeVisible();
  await drawer.getByRole('link', { name: '套餐管理', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: '套餐管理', level: 1 }),
  ).toBeVisible();
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();
  await expect(page.getByText('共 6 个套餐')).toBeVisible();
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: 'test-results/ui-plans-mobile.png',
    fullPage: true,
  });
  await toggle.click();
  await expect(drawer).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(drawer).toBeHidden();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(drawer).toBeHidden();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(toggle).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: 'test-results/ui-plans-tablet.png',
    fullPage: true,
  });
});
