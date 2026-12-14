import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '../utils/render-with-providers';
import { createTestQueryClient } from '../utils/create-test-query-client';

// Navigation tests isolate the shell; API behavior uses real Client/MSW in E2E.
vi.mock('@/features/customers/api/customers.api', async (importOriginal) => {
  const actual =
    await importOriginal<
      typeof import('@/features/customers/api/customers.api')
    >();
  return {
    ...actual,
    createCustomersApi: () => ({
      ...actual.createCustomersApi(),
      list: () =>
        Promise.resolve({ items: [], total: 0, page: 1, pageSize: 20 }),
    }),
  };
});
vi.mock('@/features/plans/api/plans.api', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/features/plans/api/plans.api')>();
  return {
    ...actual,
    createPlansApi: () => ({
      ...actual.createPlansApi(),
      list: () =>
        Promise.resolve({ items: [], total: 0, page: 1, pageSize: 20 }),
    }),
  };
});
const unexpectedRequests: string[] = [];
beforeEach(() => {
  unexpectedRequests.length = 0;
  vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
    unexpectedRequests.push(
      typeof input === 'string'
        ? input
        : input instanceof URL
          ? input.href
          : input.url,
    );
    return Promise.reject(
      new Error('Unexpected network request in shell-only test'),
    );
  });
});
afterEach(() => {
  expect(unexpectedRequests).toEqual([]);
});

describe('Application foundation', () => {
  it('P1-T01: mounts the production App entry with browser router', async () => {
    window.history.replaceState({}, '', '/');
    const { App } = await import('@/app/App');
    render(<App />);
    expect(
      await screen.findByRole('heading', { name: '客户管理', level: 1 }),
    ).toBeVisible();
  });

  it('P1-T01/T02: renders shell and redirects home', async () => {
    const { router } = renderApp();
    expect(
      await screen.findByRole('heading', { name: '客户管理', level: 1 }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/customers');
    expect(screen.getByText('SaaS Hub')).toBeVisible();
    expect(
      screen.queryByRole('link', { name: '订阅管理' }),
    ).not.toBeInTheDocument();
  });
  it('P1-T03/T04: navigates between both feature public pages', async () => {
    renderApp('/plans');
    const user = userEvent.setup();
    await user.click(screen.getByRole('link', { name: '客户管理' }));
    expect(
      await screen.findByRole('heading', { name: '客户管理', level: 1 }),
    ).toBeVisible();
    await user.click(screen.getByRole('link', { name: '套餐管理' }));
    expect(
      await screen.findByRole('heading', { name: '套餐管理', level: 1 }),
    ).toBeVisible();
  });
  it('P1-T05: shows 404 and a recovery link', async () => {
    renderApp('/missing');
    expect(await screen.findByText('您访问的页面不存在')).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: '返回客户管理' }));
    expect(
      await screen.findByRole('heading', { name: '客户管理', level: 1 }),
    ).toBeVisible();
  });
  it('isolates query caches and disables retries in tests', () => {
    const a = createTestQueryClient(),
      b = createTestQueryClient();
    a.setQueryData(['probe'], 'one');
    expect(b.getQueryData(['probe'])).toBeUndefined();
    expect(b.getDefaultOptions().queries?.retry).toBe(false);
    a.clear();
    b.clear();
  });
});
