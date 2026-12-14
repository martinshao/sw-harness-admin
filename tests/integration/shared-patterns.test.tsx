import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { describe, expect, it, vi } from 'vitest';
import { DataTable } from '@/shared/components/DataTable';
import { SearchForm } from '@/shared/components/SearchForm';
import { FormModal } from '@/shared/components/FormModal';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { StatusTag } from '@/shared/components/StatusTag';
import { ErrorState } from '@/shared/components/ErrorState';
import type { ReactNode } from 'react';
const stable = (children: ReactNode) =>
  render(
    <ConfigProvider
      locale={zhCN}
      button={{ autoInsertSpace: false }}
      theme={{ token: { motion: false } }}
    >
      {children}
    </ConfigProvider>,
  );
describe('Shared documented patterns', () => {
  it('renders controlled rows and emits pagination intent without inventing data', async () => {
    const change = vi.fn();
    stable(
      <DataTable<{ id: string; name: string }>
        rowKey="id"
        columns={[{ title: '名称', dataIndex: 'name' }]}
        dataSource={[{ id: 'a', name: '第一条' }]}
        pagination={{
          current: 1,
          pageSize: 1,
          total: 2,
          showSizeChanger: false,
        }}
        onChange={change}
      />,
    );
    expect(screen.getByText('第一条')).toBeVisible();
    await userEvent.click(screen.getByText('2'));
    expect(change).toHaveBeenCalledWith(
      expect.objectContaining({ current: 2 }),
      expect.anything(),
      expect.anything(),
      expect.anything(),
    );
    expect(screen.getByText('第一条')).toBeVisible();
  });
  it('search form emits submitted draft only on explicit submit', async () => {
    const submit = vi.fn();
    stable(
      <SearchForm onSubmit={submit}>
        <label>
          查询值
          <input />
        </label>
        <button type="submit">执行查询</button>
      </SearchForm>,
    );
    await userEvent.type(screen.getByLabelText('查询值'), '草稿');
    expect(submit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: '执行查询' }));
    expect(submit).toHaveBeenCalledTimes(1);
  });
  it('dirty close can be declined without submitting or closing', async () => {
    const close = vi.fn(),
      submit = vi.fn();
    stable(
      <FormModal
        title="通用编辑"
        dirty
        pending={false}
        onClose={close}
        onSubmit={submit}
      >
        <input aria-label="通用字段" defaultValue="原始草稿" />
      </FormModal>,
    );
    await userEvent.click(screen.getByRole('button', { name: '取消' }));
    await waitFor(() =>
      expect(screen.getByText('放弃未保存的修改？')).toBeVisible(),
    );
    await userEvent.click(
      screen.getAllByRole('button', { name: '取消' }).at(-1)!,
    );
    expect(close).not.toHaveBeenCalled();
    expect(submit).not.toHaveBeenCalled();
    expect(screen.getByLabelText('通用字段')).toHaveValue('原始草稿');
  });
  it('pending prevents cancelling and keyboard dismissal', async () => {
    const close = vi.fn(),
      submit = vi.fn();
    stable(
      <FormModal title="进行中" dirty pending onClose={close} onSubmit={submit}>
        表单内容
      </FormModal>,
    );
    expect(screen.getByRole('button', { name: '取消' })).toBeDisabled();
    await userEvent.keyboard('{Escape}');
    expect(close).not.toHaveBeenCalled();
  });
  it('confirmation supports cancellation and outcome-uncertain disabling', async () => {
    const confirm = vi.fn(),
      cancel = vi.fn();
    stable(
      <ConfirmDialog
        title="危险操作"
        pending={false}
        confirmDisabled
        onConfirm={confirm}
        onCancel={cancel}
      >
        资源标识
      </ConfirmDialog>,
    );
    expect(screen.getByRole('button', { name: '确认' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '取消' }));
    expect(cancel).toHaveBeenCalledOnce();
    expect(confirm).not.toHaveBeenCalled();
  });
  it('status has a textual label, error retry emits only a query intent', async () => {
    const retry = vi.fn();
    stable(
      <>
        <StatusTag active={false}>已归档</StatusTag>
        <ErrorState message="查询失败" onRetry={retry} />
      </>,
    );
    expect(screen.getByText('已归档')).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent('查询失败');
    await userEvent.click(screen.getByRole('button', { name: '重试' }));
    expect(retry).toHaveBeenCalledOnce();
  });
});

it('background refresh keeps data visible and query retry stays explicit', async () => {
  const retry = vi.fn();
  stable(
    <DataTable<{ id: string; name: string }>
      rowKey="id"
      columns={[{ title: '名称', dataIndex: 'name' }]}
      dataSource={[{ id: 'a', name: '缓存资料' }]}
      refreshing
      errorMessage="刷新失败"
      onRetry={retry}
      pagination={false}
    />,
  );
  expect(screen.getByText('缓存资料')).toBeVisible();
  expect(screen.getByRole('status')).toHaveTextContent('正在刷新列表');
  await userEvent.click(screen.getByRole('button', { name: '重试' }));
  expect(retry).toHaveBeenCalledOnce();
});
it('collapsing query fields preserves an unsubmitted draft without triggering a request', async () => {
  const submit = vi.fn();
  stable(
    <SearchForm onSubmit={submit}>
      <label>
        筛选草稿
        <input defaultValue="保留内容" />
      </label>
      <button type="submit">应用</button>
    </SearchForm>,
  );
  const field = screen.getByLabelText('筛选草稿');
  await userEvent.type(field, 'ABC');
  await userEvent.click(screen.getByRole('button', { name: '收起筛选' }));
  expect(field.closest('fieldset')).toHaveAttribute('hidden');
  expect(submit).not.toHaveBeenCalled();
  await userEvent.click(screen.getByRole('button', { name: '展开筛选' }));
  expect(field).toHaveValue('保留内容ABC');
  await userEvent.click(screen.getByRole('button', { name: '应用' }));
  expect(submit).toHaveBeenCalledOnce();
});
