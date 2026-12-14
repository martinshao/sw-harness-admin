import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { AppProviders } from '@/app/providers/AppProviders';
import { CopyEmailButton } from '@/features/customers/components/CopyEmailButton';
import { createTestQueryClient } from '../utils/create-test-query-client';
it('copies exactly the current email and prevents concurrent writes', async () => {
  const user = userEvent.setup();
  let finish: (() => void) | undefined;
  const write = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  vi.spyOn(navigator.clipboard, 'writeText').mockImplementation(write);
  render(
    <AppProviders queryClient={createTestQueryClient()}>
      <CopyEmailButton email="copy@example.test" />
    </AppProviders>,
  );
  await user.dblClick(screen.getByRole('button', { name: '复制客户邮箱' }));
  expect(write).toHaveBeenCalledTimes(1);
  expect(write).toHaveBeenCalledWith('copy@example.test');
  finish?.();
  await waitFor(() => expect(screen.getByText('邮箱已复制')).toBeVisible());
});
it('reports clipboard denial instead of claiming success', async () => {
  const user = userEvent.setup();
  vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(
    new Error('denied'),
  );
  render(
    <AppProviders queryClient={createTestQueryClient()}>
      <CopyEmailButton email="copy@example.test" />
    </AppProviders>,
  );
  await user.click(screen.getByRole('button', { name: '复制客户邮箱' }));
  await waitFor(() =>
    expect(screen.getByText('复制失败，请手动选择邮箱复制')).toBeVisible(),
  );
  expect(screen.queryByText('邮箱已复制')).not.toBeInTheDocument();
});
