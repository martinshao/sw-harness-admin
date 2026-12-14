import { ConfigProvider } from 'antd';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { CustomerFormDialog } from '@/features/customers/components/CustomerFormDialog';
import { ApiError } from '@/shared/api/api-error';
import { AppProviders } from '@/app/providers/AppProviders';
import { createTestQueryClient } from '../utils/create-test-query-client';
async function fill() {
  await userEvent.type(screen.getByLabelText('企业名称'), '测试公司');
  await userEvent.type(screen.getByLabelText('联系人'), '张三');
  await userEvent.type(screen.getByLabelText('邮箱'), 'test@example.test');
}
it('keeps duplicate-email input and focuses the email field', async () => {
  const save = vi.fn().mockRejectedValue(
    new ApiError('http', 'CUSTOMER_EMAIL_DUPLICATED', 'duplicate', {
      status: 409,
    }),
  );
  render(
    <ConfigProvider theme={{ token: { motion: false } }}>
      <AppProviders queryClient={createTestQueryClient()}>
        <CustomerFormDialog onSave={save} onClose={vi.fn()} />
      </AppProviders>
    </ConfigProvider>,
  );
  await fill();
  await userEvent.click(screen.getByRole('button', { name: '保存' }));
  await waitFor(() =>
    expect(screen.getByText('该邮箱已被其他客户使用')).toBeVisible(),
  );
  expect(screen.getByLabelText('企业名称')).toHaveValue('测试公司');
  expect(screen.getByLabelText('邮箱')).toHaveFocus();
  expect(save).toHaveBeenCalledTimes(1);
});
it('blocks duplicate submissions and closing while pending, then closes on success', async () => {
  let finish: (() => void) | undefined;
  const save = vi.fn(
    () =>
      new Promise<void>((resolve) => {
        finish = resolve;
      }),
  );
  const close = vi.fn();
  render(
    <ConfigProvider theme={{ token: { motion: false } }}>
      <AppProviders queryClient={createTestQueryClient()}>
        <CustomerFormDialog onSave={save} onClose={close} />
      </AppProviders>
    </ConfigProvider>,
  );
  await fill();
  await userEvent.dblClick(screen.getByRole('button', { name: '保存' }));
  expect(save).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button', { name: '取消' })).toBeDisabled();
  finish?.();
  await waitFor(() => expect(close).toHaveBeenCalledTimes(1));
});
it('warns before discarding and preserves input after declining', async () => {
  const close = vi.fn();
  render(
    <ConfigProvider theme={{ token: { motion: false } }}>
      <AppProviders queryClient={createTestQueryClient()}>
        <CustomerFormDialog onSave={vi.fn()} onClose={close} />
      </AppProviders>
    </ConfigProvider>,
  );
  await fill();
  await userEvent.click(screen.getByRole('button', { name: '取消' }));
  await waitFor(() =>
    expect(screen.getByText('放弃未保存的修改？')).toBeVisible(),
  );
  const cancel = screen.getAllByRole('button', { name: '取消' });
  await userEvent.click(cancel[cancel.length - 1]!);
  expect(close).not.toHaveBeenCalled();
  expect(screen.getByLabelText('企业名称')).toHaveValue('测试公司');
});
it.each(['network', 'timeout', 'contract'] as const)(
  'does not resubmit uncertain %s writes and preserves fields',
  async (kind) => {
    const save = vi.fn().mockRejectedValue(
      new ApiError(kind, 'UNCERTAIN_WRITE', 'unavailable', {
        fieldErrors:
          kind === 'contract'
            ? [{ field: '/id', message: 'invalid response' }]
            : [],
      }),
    );
    render(
      <ConfigProvider theme={{ token: { motion: false } }}>
        <AppProviders queryClient={createTestQueryClient()}>
          <CustomerFormDialog onSave={save} onClose={vi.fn()} />
        </AppProviders>
      </ConfigProvider>,
    );
    await fill();
    await userEvent.click(screen.getByRole('button', { name: '保存' }));
    await waitFor(() =>
      expect(screen.getByText(/保存结果暂不确定/)).toBeVisible(),
    );
    expect(screen.getByRole('button', { name: '保存' })).toBeDisabled();
    expect(screen.getByLabelText('邮箱')).toHaveValue('test@example.test');
  },
);
