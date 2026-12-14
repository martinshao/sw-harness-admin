import { test, expect, type Page } from '@playwright/test';
async function open(page: Page, path = '/plans') {
  await page.goto(path);
  await expect(
    page.getByRole('heading', { name: '套餐管理', level: 1 }),
  ).toBeVisible();
}
async function fill(page: Page, name = '复用验证套餐') {
  await page.getByLabel('套餐名称', { exact: true }).fill(name);
  await page.getByLabel('价格（USD）', { exact: true }).fill('29.99');
  await page.getByLabel('权益', { exact: true }).fill('团队空间\nAPI支持');
}
test('P5 full P0 lifecycle: create, detail, edit, publish, locked cycle, archive, delete', async ({
  page,
}) => {
  await open(page);
  await expect(page.getByText('共 6 个套餐')).toBeVisible();
  await page.getByRole('button', { name: '新增套餐', exact: true }).click();
  await fill(page);
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  const row = page.getByRole('row').filter({ hasText: '复用验证套餐' });
  await expect(row).toContainText('$29.99');
  await expect(row).toContainText('草稿');
  await row.getByRole('button', { name: '详情', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('API支持');
  await expect(page.getByRole('dialog')).toContainText('$29.99 USD');
  await page.getByRole('button', { name: '关闭', exact: true }).click();
  await row.getByRole('button', { name: '编辑', exact: true }).click();
  await expect(page.getByLabel('价格（USD）', { exact: true })).toHaveValue(
    '29.99',
  );
  await page.getByLabel('价格（USD）', { exact: true }).fill('39.99');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(row).toContainText('$39.99');
  await row.getByRole('button', { name: '发布', exact: true }).click();
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(row).toContainText('已发布');
  await expect(
    row.getByRole('button', { name: '删除', exact: true }),
  ).toHaveCount(0);
  await row.getByRole('button', { name: '编辑', exact: true }).click();
  await expect(page.getByRole('combobox', { name: /计费周期/ })).toBeDisabled();
  await page.getByLabel('价格（USD）', { exact: true }).fill('49.99');
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(row).toContainText('$49.99');
  await row.getByRole('button', { name: '归档', exact: true }).click();
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(row).toContainText('已归档');
  await expect(
    row.getByRole('button', { name: '编辑', exact: true }),
  ).toHaveCount(0);
  await expect(
    row.getByRole('button', { name: '发布', exact: true }),
  ).toHaveCount(0);
  await row.getByRole('button', { name: '删除', exact: true }).click();
  await page.getByRole('button', { name: '取消', exact: true }).click();
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: '删除', exact: true }).click();
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(row).toHaveCount(0);
  await expect(page.getByText('共 6 个套餐')).toBeVisible();
});
test('P5 filters/URL/last page and narrow layout', async ({ page }) => {
  await open(page, '/plans?status=DRAFT&pageSize=1&page=2&sortOrder=asc');
  await expect(page.getByText('共 2 个套餐')).toBeVisible();
  await page.reload();
  await expect(page.getByText('共 2 个套餐')).toBeVisible();
  await page
    .locator('tbody tr[data-row-key]')
    .first()
    .getByRole('button', { name: '删除', exact: true })
    .click();
  await page.getByRole('button', { name: '确认', exact: true }).click();
  await expect(page).not.toHaveURL(/page=2/);
  await expect(page).toHaveURL(/status=DRAFT/);
  await expect(page).toHaveURL(/sortOrder=asc/);
  await expect(page.getByText('共 1 个套餐')).toBeVisible();
  await page.getByRole('button', { name: '重置', exact: true }).click();
  await expect(page.getByText('共 5 个套餐')).toBeVisible();
  await page.getByRole('combobox', { name: '周期筛选', exact: true }).click();
  await page.getByRole('option', { name: '每年', exact: true }).click();
  await page.getByRole('button', { name: '查询', exact: true }).click();
  await expect(page).toHaveURL(/billingCycle=YEARLY/);
  await page.reload();
  await expect(
    page.getByRole('combobox', { name: '周期筛选', exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('label').filter({ hasText: '周期筛选' }),
  ).toContainText('每年');
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.locator('.sidebar')).toBeHidden();
  await expect(
    page.getByRole('button', { name: '打开导航菜单', exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
  await page.screenshot({
    path: 'test-results/plans-mobile.png',
    fullPage: true,
  });
});
test('P5 failed input is retained, uncertain network writes do not resubmit', async ({
  page,
}) => {
  await open(page);
  await expect(page.getByText('共 6 个套餐')).toBeVisible();
  await page.getByRole('button', { name: '新增套餐', exact: true }).click();
  await fill(page, '错误恢复套餐');
  await page.evaluate(() => window.__saasHubMock?.scenario('SERVER_ERROR'));
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(
    page.getByText('保存失败，输入已保留，请稍后重试'),
  ).toBeVisible();
  await expect(page.getByLabel('套餐名称', { exact: true })).toHaveValue(
    '错误恢复套餐',
  );
  await page.evaluate(() => window.__saasHubMock?.scenario('NORMAL'));
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page
    .getByRole('row')
    .filter({ hasText: '错误恢复套餐' })
    .getByRole('button', { name: '编辑', exact: true })
    .click();
  await expect(page.getByLabel('套餐名称', { exact: true })).toHaveValue(
    '错误恢复套餐',
  );
  await page.getByLabel('描述', { exact: true }).fill('不丢失');
  await page.evaluate(() => window.__saasHubMock?.scenario('NETWORK_ERROR'));
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByText(/保存结果暂不确定/)).toBeVisible();
  await expect(
    page.getByRole('button', { name: '保存', exact: true }),
  ).toBeDisabled();
  await expect(page.getByLabel('描述', { exact: true })).toHaveValue('不丢失');
});
test('P5 slow save writes once and restores focus; server rules also hold outside UI', async ({
  page,
}) => {
  await open(page);
  await expect(page.getByText('共 6 个套餐')).toBeVisible();
  await page.evaluate(() => window.__saasHubMock?.scenario('SLOW'));
  let writes = 0;
  page.on('request', (request) => {
    if (
      request.method() === 'POST' &&
      new URL(request.url()).pathname === '/api/v1/plans'
    )
      writes++;
  });
  const trigger = page.getByRole('button', { name: '新增套餐', exact: true });
  await trigger.click();
  await fill(page, '慢速套餐');
  await page.getByRole('button', { name: '保存', exact: true }).dblclick();
  await expect(
    page.getByRole('button', { name: '取消', exact: true }),
  ).toBeDisabled();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(writes).toBe(1);
  await expect(trigger).toBeFocused();
  const result = await page.evaluate(async () => {
    window.__saasHubMock?.scenario('NORMAL');
    const response = await fetch(
      '/api/v1/plans/20000000-0000-4000-8000-000000000003',
      { method: 'DELETE' },
    );
    return {
      status: response.status,
      body: (await response.json()) as unknown,
    };
  });
  expect(result.status).toBe(409);
  expect(result.body).toMatchObject({ code: 'PLAN_DELETE_FORBIDDEN' });
  await page.screenshot({
    path: 'test-results/plans-desktop.png',
    fullPage: true,
  });
});
