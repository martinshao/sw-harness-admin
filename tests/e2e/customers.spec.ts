import { test, expect, type Page } from '@playwright/test';
async function open(page: Page, path = '/customers') {
  await page.goto(path);
  await expect(
    page.getByRole('heading', { name: '客户管理', exact: true }),
  ).toBeVisible();
  await expect(page.getByText('共 30 位客户')).toBeVisible();
}
async function fill(page: Page, name: string, email: string) {
  await page.getByLabel('企业名称', { exact: true }).fill(name);
  await page.getByLabel('联系人', { exact: true }).fill('交付联系人');
  await page.getByLabel('邮箱', { exact: true }).fill(email);
}
test('AC-CUS-001/003/005/006/008/009: real UI CRUD, detail and both status directions', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: '新增客户', exact: true }).click();
  await fill(page, 'Phase3 客户', 'phase3@example.test');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  let row = page.getByRole('row').filter({ hasText: 'Phase3 客户' });
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: '详情', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('phase3@example.test');
  await expect(page.getByRole('dialog')).toContainText('创建时间');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: '关闭', exact: true })
    .click();
  await row.getByRole('button', { name: '编辑', exact: true }).click();
  await expect(page.getByLabel('企业名称', { exact: true })).toHaveValue(
    'Phase3 客户',
  );
  await page.getByLabel('企业名称', { exact: true }).fill('Phase3 已编辑');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  row = page.getByRole('row').filter({ hasText: 'Phase3 已编辑' });
  await row.getByRole('button', { name: '停用', exact: true }).click();
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(
    row.getByRole('button', { name: '启用', exact: true }),
  ).toBeVisible();
  await row.getByRole('button', { name: '启用', exact: true }).click();
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(
    row.getByRole('button', { name: '停用', exact: true }),
  ).toBeVisible();
  await row.getByRole('button', { name: '删除', exact: true }).click();
  await page.getByRole('button', { name: '取消', exact: true }).click();
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: '删除', exact: true }).click();
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(row).toHaveCount(0);
  await expect(page.getByText('共 30 位客户')).toBeVisible();
});
test('AC-CUS-002/011: duplicate email retained; correct and retry', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: '新增客户', exact: true }).click();
  await fill(page, '邮箱冲突客户', ' CONTACT1@EXAMPLE.TEST ');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByText('该邮箱已被其他客户使用')).toBeVisible();
  await expect(page.getByLabel('企业名称', { exact: true })).toHaveValue(
    '邮箱冲突客户',
  );
  await expect(page.getByLabel('邮箱', { exact: true })).toBeFocused();
  await page
    .getByLabel('邮箱', { exact: true })
    .fill('new-phase3@example.test');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(
    page.getByRole('row').filter({ hasText: '邮箱冲突客户' }),
  ).toBeVisible();
});
test('P3-AC-007/010/014: URL filters restore, search resets page, last-page delete corrects URL', async ({
  page,
}) => {
  await open(page, '/customers?page=2');
  await page
    .getByLabel('企业名称搜索', { exact: true })
    .fill('Example Company 0');
  await page.getByRole('button', { name: '查询', exact: true }).click();
  await expect(page).not.toHaveURL(/page=2/);
  await expect(page.getByText('共 9 位客户')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('企业名称搜索', { exact: true })).toHaveValue(
    'Example Company 0',
  );
  await page.goto('/customers?status=INACTIVE&pageSize=1&page=6');
  await expect(page.getByText('共 6 位客户')).toBeVisible();
  const row = page.locator('tbody tr[data-row-key]').first();
  await row.getByRole('button', { name: '删除', exact: true }).click();
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(page).toHaveURL(/page=5/);
  await expect(page).toHaveURL(/status=INACTIVE/);
  await expect(page.getByText('共 5 位客户')).toBeVisible();
  await page.reload();
  await expect(page.getByText('共 5 位客户')).toBeVisible();
});
test('P3-AC-009/013: failed editing retains draft, list retry recovers, empty state', async ({
  page,
}) => {
  await open(page);
  await page
    .locator('tbody tr[data-row-key]')
    .first()
    .getByRole('button', { name: '编辑', exact: true })
    .click();
  await expect(page.getByLabel('企业名称', { exact: true })).toHaveValue(
    /Example/,
  );
  await page.getByLabel('企业名称', { exact: true }).fill('保留失败草稿');
  await page.evaluate(() => window.__saasHubMock?.scenario('SERVER_ERROR'));
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(
    page.getByText('保存失败，输入已保留，请稍后重试'),
  ).toBeVisible();
  await expect(page.getByLabel('企业名称', { exact: true })).toHaveValue(
    '保留失败草稿',
  );
  await page.evaluate(() => window.__saasHubMock?.scenario('NORMAL'));
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.evaluate(() => window.__saasHubMock?.scenario('SERVER_ERROR'));
  await page.getByRole('button', { name: '刷新列表', exact: true }).click();
  await expect(
    page.getByText('客户列表加载失败，已有数据可能不是最新'),
  ).toBeVisible();
  await page.evaluate(() => window.__saasHubMock?.scenario('NORMAL'));
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await expect(
    page.getByText('客户列表加载失败，已有数据可能不是最新'),
  ).toHaveCount(0);
  await page.getByLabel('企业名称搜索', { exact: true }).fill('不存在的企业');
  await page.getByRole('button', { name: '查询', exact: true }).click();
  await expect(
    page.getByText('没有符合条件的客户，请调整查询条件'),
  ).toBeVisible();
});
test('P3 review regression: sorting toggles, stale detail refresh failure preserves edit draft', async ({
  page,
}) => {
  await open(page);
  await expect(page.locator('tbody tr[data-row-key]').first()).toContainText(
    'Example Company 30',
  );
  await page.getByRole('columnheader', { name: /创建时间/ }).click();
  await expect(page).toHaveURL(/sortOrder=asc/);
  await expect(page.locator('tbody tr[data-row-key]').first()).toContainText(
    'Example Company 01',
  );
  const row = page.locator('tbody tr[data-row-key]').first();
  await row.getByRole('button', { name: '详情', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('contact1@example.test');
  await page.getByRole('button', { name: '关闭', exact: true }).click();
  // Cache becomes stale by advancing the browser clock, without sleeping for 30 seconds.
  await page.clock.install();
  await page.clock.fastForward(31000);
  await page.evaluate(() => window.__saasHubMock?.scenario('SERVER_ERROR'));
  await row.getByRole('button', { name: '编辑', exact: true }).click();
  await page.getByLabel('企业名称', { exact: true }).fill('后台失败仍保留草稿');
  await expect(page.getByLabel('企业名称', { exact: true })).toHaveValue(
    '后台失败仍保留草稿',
  );
  // Wait for the failed detail retry response, not a fixed delay.
  await expect(
    page.getByText('后台资料刷新失败，当前编辑内容已保留'),
  ).toBeVisible();
  await expect(page.getByLabel('企业名称', { exact: true })).toHaveValue(
    '后台失败仍保留草稿',
  );
});
test('P3-AC-012 and AC-COM-010: slow save submits once and restores trigger focus', async ({
  page,
}) => {
  await open(page);
  await page.screenshot({
    path: 'test-results/customers-desktop.png',
    fullPage: true,
  });
  await page.evaluate(() => window.__saasHubMock?.scenario('SLOW'));
  let writes = 0;
  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      new URL(request.url()).pathname === '/api/v1/customers'
    )
      writes++;
  });
  const trigger = page.getByRole('button', { name: '新增客户', exact: true });
  await trigger.click();
  await fill(page, '慢速客户', 'slow-phase3@example.test');
  await page.getByRole('button', { name: '保存', exact: true }).dblclick();
  await expect(
    page.getByRole('button', { name: '取消', exact: true }),
  ).toBeDisabled();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(writes).toBe(1);
  await expect(trigger).toBeFocused();
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.locator('.sidebar')).toBeHidden();
  await expect(
    page.getByRole('button', { name: '打开导航菜单', exact: true }),
  ).toBeVisible();
  const toggle = await page
    .getByRole('button', { name: '打开导航菜单', exact: true })
    .boundingBox();
  const heading = await page
    .getByRole('heading', { name: '客户管理', level: 1 })
    .boundingBox();
  expect(toggle && heading && toggle.y + toggle.height <= heading.y).toBe(true);
  await page.screenshot({
    path: 'test-results/customers-mobile.png',
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test('AC-CUS-007: status search applies on submit, reset and pagination preserve URL meaning', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('combobox', { name: '客户状态', exact: true }).click();
  await page.getByRole('option', { name: '停用', exact: true }).click();
  await expect(page).not.toHaveURL(/status=/);
  await page.getByRole('button', { name: '查询', exact: true }).click();
  await expect(page).toHaveURL(/status=INACTIVE/);
  await expect(page.getByText('共 6 位客户')).toBeVisible();
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(page).toHaveURL(/\/customers$/);
  await expect(page.getByText('共 30 位客户')).toBeVisible();
});

test('P3 review regression: synchronous invalid form focuses first error', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: '新增客户', exact: true }).click();
  await page.getByLabel('邮箱', { exact: true }).focus();
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByText('企业名称须为 2—100 个字符')).toBeVisible();
  await expect(page.getByLabel('企业名称', { exact: true })).toBeFocused();
});

test('AC-CUS-008/012: missing details recover and failed deletion keeps record', async ({
  page,
}) => {
  await open(page);
  const row = page.locator('tbody tr[data-row-key]').first();
  await page.evaluate(() => window.__saasHubMock?.scenario('NOT_FOUND'));
  await row.getByRole('button', { name: '详情', exact: true }).click();
  await expect(page.getByText('客户已不存在', { exact: true })).toBeVisible();
  await page.evaluate(() => window.__saasHubMock?.scenario('NORMAL'));
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText(
    'contact30@example.test',
  );
  await page.getByRole('button', { name: '关闭', exact: true }).click();
  await row.getByRole('button', { name: '删除', exact: true }).click();
  await page.evaluate(() => window.__saasHubMock?.scenario('SERVER_ERROR'));
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(
    page.getByText('操作失败，原记录保留，请稍后重试'),
  ).toBeVisible();
  await expect(page.getByText('共 30 位客户')).toBeVisible();
  await page.evaluate(() => window.__saasHubMock?.scenario('NORMAL'));
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('共 29 位客户')).toBeVisible();
});
