import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Alert,
  App,
  Button,
  Empty,
  Modal,
  Space,
  Spin,
  type TableProps,
} from 'antd';
import type { Customer, CustomerQuery } from '@/shared/api/types';
import { ApiError } from '@/shared/api/api-error';
import { Icon } from '@/shared/components/Icon';
import { PageHeader } from '@/shared/components/PageHeader';
import { DataTable } from '@/shared/components/DataTable';
import { StatusTag } from '@/shared/components/StatusTag';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { ErrorState } from '@/shared/components/ErrorState';
import {
  useCustomerMutations,
  useCustomerQuery,
  useCustomersQuery,
} from '../hooks/use-customers';
import {
  lastCustomerPage,
  readCustomerQuery,
  writeCustomerQuery,
} from '../model/url-query';
import {
  createCustomerBody,
  updateCustomerBody,
  type CustomerFormValues,
} from '../model/customer-form';
import { CustomerFormDialog } from '../components/CustomerFormDialog';
import { CustomerSearchForm } from '../components/CustomerSearchForm';
import { CustomerDetailDrawer } from '../components/CustomerDetailDrawer';
type Editor = { kind: 'create' } | { kind: 'edit'; id: string };
type Action = { kind: 'delete' | 'status'; customer: Customer };
export function CustomersPage() {
  const { message } = App.useApp();
  const [comfortable, setComfortable] = useState(false);
  const [params, setParams] = useSearchParams();
  const query = readCustomerQuery(params);
  const canonical = writeCustomerQuery(query).toString();
  const [editor, setEditor] = useState<Editor | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [actionError, setActionError] = useState('');
  const [actionUncertain, setActionUncertain] = useState(false);
  const [refreshFailed, setRefreshFailed] = useState(false);
  const [acting, setActing] = useState(false);
  const actionLock = useRef(false);
  const trigger = useRef<HTMLElement | null>(null);
  const list = useCustomersQuery(query);
  const editing = useCustomerQuery(editor?.kind === 'edit' ? editor.id : null);
  const mutations = useCustomerMutations(() => setRefreshFailed(true));
  const changeQuery = (next: CustomerQuery) =>
    setParams(writeCustomerQuery(next), { preventScrollReset: true });
  useEffect(() => {
    if (params.toString() !== canonical)
      setParams(new URLSearchParams(canonical), {
        replace: true,
        preventScrollReset: true,
      });
  }, [canonical, params, setParams]);
  const validPage = list.data
    ? lastCustomerPage(list.data.total, query.pageSize)
    : query.page;
  useEffect(() => {
    if (
      list.isSuccess &&
      !list.isFetching &&
      !list.isPlaceholderData &&
      query.page > validPage
    ) {
      const next = readCustomerQuery(params);
      next.page = validPage;
      setParams(writeCustomerQuery(next), {
        replace: true,
        preventScrollReset: true,
      });
    }
  }, [
    list.isSuccess,
    list.isFetching,
    list.isPlaceholderData,
    query.page,
    validPage,
    params,
    setParams,
  ]);
  const rememberFocus = () => {
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  };
  const restoreFocus = () =>
    requestAnimationFrame(() => {
      if (trigger.current?.isConnected) trigger.current.focus();
      else document.getElementById('main-content')?.focus();
    });
  const closeEditor = () => {
    setEditor(null);
    restoreFocus();
  };
  const save = async (values: CustomerFormValues) => {
    if (editor?.kind === 'edit')
      await mutations.update.mutateAsync({
        id: editor.id,
        body: updateCustomerBody(values),
      });
    else await mutations.create.mutateAsync(createCustomerBody(values));
    void message.success('客户资料已保存');
  };
  const confirm = async () => {
    if (!action || actionLock.current || actionUncertain) return;
    actionLock.current = true;
    setActing(true);
    setActionError('');
    try {
      if (action.kind === 'delete')
        await mutations.remove.mutateAsync(action.customer.id);
      else
        await mutations.status.mutateAsync({
          id: action.customer.id,
          status: action.customer.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
        });
      void message.success(
        action.kind === 'delete' ? '客户已删除' : '客户状态已更新',
      );
      setAction(null);
      restoreFocus();
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'cancelled') return;
      if (
        error instanceof ApiError &&
        (error.kind === 'network' ||
          error.kind === 'timeout' ||
          error.kind === 'contract')
      ) {
        setActionUncertain(true);
        setActionError('操作结果暂不确定，请取消并刷新列表核实，勿重复提交。');
      } else if (error instanceof ApiError && error.status === 404) {
        setActionError('客户已不存在，请取消并刷新列表');
        void list.refetch();
      } else setActionError('操作失败，原记录保留，请稍后重试');
    } finally {
      actionLock.current = false;
      setActing(false);
    }
  };
  const columns: TableProps<Customer>['columns'] = [
    {
      title: '#',
      key: 'number',
      width: 48,
      align: 'center',
      render: (_value: unknown, _record, index) =>
        (query.page - 1) * query.pageSize + index + 1,
    },
    {
      title: '企业名称',
      dataIndex: 'name',
      key: 'name',
      width: 210,
      render: (_value: unknown, customer) => (
        <Button
          type="link"
          className="resource-name"
          onClick={() => {
            rememberFocus();
            setDetailId(customer.id);
          }}
        >
          {customer.name}
        </Button>
      ),
    },
    {
      title: '联系人',
      dataIndex: 'contactName',
      ellipsis: true,
      key: 'contact',
      width: 110,
    },
    {
      title: '邮箱',
      dataIndex: 'email',
      ellipsis: true,
      key: 'email',
      width: 230,
    },
    {
      title: '状态',
      key: 'status',
      width: 90,
      render: (_value: unknown, customer) => (
        <StatusTag active={customer.status === 'ACTIVE'}>
          {customer.status === 'ACTIVE' ? '启用' : '停用'}
        </StatusTag>
      ),
    },
    {
      title: '创建时间',
      key: 'createdAt',
      dataIndex: 'createdAt',
      width: 140,
      sorter: true,
      sortDirections: ['ascend', 'descend', 'ascend'],
      sortOrder: query.sortOrder === 'asc' ? 'ascend' : 'descend',
      render: (value: string) => new Date(value).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'actions',
      width: 230,
      render: (_value: unknown, customer) => (
        <Space size={0}>
          <Button
            type="link"
            onClick={() => {
              rememberFocus();
              setDetailId(customer.id);
            }}
          >
            详情
          </Button>
          <Button
            type="link"
            disabled={acting}
            onClick={() => {
              rememberFocus();
              setEditor({ kind: 'edit', id: customer.id });
            }}
          >
            编辑
          </Button>
          <Button
            type="link"
            disabled={acting}
            onClick={() => {
              rememberFocus();
              setActionError('');
              setActionUncertain(false);
              setAction({ kind: 'status', customer });
            }}
          >
            {customer.status === 'ACTIVE' ? '停用' : '启用'}
          </Button>
          <Button
            type="link"
            danger
            disabled={acting}
            onClick={() => {
              rememberFocus();
              setActionError('');
              setActionUncertain(false);
              setAction({ kind: 'delete', customer });
            }}
          >
            删除
          </Button>
        </Space>
      ),
    },
  ];
  return (
    <section aria-label="客户管理内容" className="resource-panel">
      <CustomerSearchForm
        key={`${query.keyword}/${query.status ?? ''}`}
        query={query}
        onSearch={(keyword, status) => {
          const rest = { ...query };
          delete rest.status;
          changeQuery({
            ...rest,
            keyword,
            ...(status ? { status } : {}),
            page: 1,
          });
        }}
      />
      <div className="resource-table-card">
        <PageHeader
          title="客户列表"
          description="维护客户资料，查看与管理合作状态"
          actions={
            <Space wrap className="resource-actions">
              <Button
                type="text"
                className="density-toggle"
                aria-label={comfortable ? '切换为紧凑密度' : '切换为舒适密度'}
                aria-pressed={comfortable}
                icon={<Icon name="density" />}
                onClick={() => setComfortable((value) => !value)}
              >
                {comfortable ? '舒适' : '紧凑'}
              </Button>
              <Button
                icon={<Icon name="refresh" />}
                loading={list.isFetching}
                onClick={() => {
                  setRefreshFailed(false);
                  void list.refetch();
                }}
              >
                刷新列表
              </Button>
              <Button
                type="primary"
                icon={<Icon name="plus" />}
                onClick={() => {
                  rememberFocus();
                  setEditor({ kind: 'create' });
                }}
              >
                新增客户
              </Button>
            </Space>
          }
        />
        {refreshFailed && (
          <Alert
            role="alert"
            type="warning"
            title="写入已成功，但列表刷新失败。请刷新列表，不要重复提交。"
          />
        )}
        <DataTable<Customer>
          rowKey="id"
          size={comfortable ? 'middle' : 'small'}
          columns={columns}
          dataSource={list.data?.items ?? []}
          loading={list.isPending}
          refreshing={list.isFetching && !list.isPending}
          {...(list.isError
            ? {
                errorMessage: '客户列表加载失败，已有数据可能不是最新',
                onRetry: () => {
                  void list.refetch();
                },
              }
            : {})}
          locale={{
            emptyText: list.isPending ? (
              '正在加载客户…'
            ) : list.isError ? (
              '暂时无法获取客户'
            ) : (
              <Empty
                description={
                  query.keyword || query.status
                    ? '没有符合条件的客户，请调整查询条件'
                    : '暂无客户，点击新增客户开始'
                }
              />
            ),
          }}
          pagination={{
            current: query.page,
            pageSize: query.pageSize,
            total: list.data?.total ?? 0,
            showSizeChanger: true,
            showQuickJumper: true,
            pageSizeOptions: [10, 20, 50, 100],
            showTotal: (total) => `共 ${total} 位客户`,
          }}
          onChange={(pagination, _filters, sorter, extra) => {
            const sort = Array.isArray(sorter) ? sorter[0] : sorter;
            changeQuery({
              ...query,
              page:
                extra.action === 'sort' ||
                pagination.pageSize !== query.pageSize
                  ? 1
                  : (pagination.current ?? 1),
              pageSize: pagination.pageSize ?? 20,
              sortOrder: sort?.order === 'ascend' ? 'asc' : 'desc',
            });
          }}
        />
      </div>
      {editor?.kind === 'create' && (
        <CustomerFormDialog onSave={save} onClose={closeEditor} />
      )}
      {editor?.kind === 'edit' &&
        (editing.isPending ? (
          <Modal open title="编辑客户" footer={null} onCancel={closeEditor}>
            <Spin aria-label="正在加载客户资料" />
          </Modal>
        ) : editing.isError && !editing.data ? (
          <Modal open title="编辑客户" footer={null} onCancel={closeEditor}>
            <ErrorState
              message={
                editing.error instanceof ApiError &&
                editing.error.status === 404
                  ? '客户已不存在，请关闭并刷新列表'
                  : '客户资料加载失败'
              }
              onRetry={() => {
                void editing.refetch();
              }}
            />
          </Modal>
        ) : (
          editing.data && (
            <CustomerFormDialog
              key={editor.id}
              customer={editing.data}
              refreshError={editing.isError}
              onSave={save}
              onClose={closeEditor}
            />
          )
        ))}
      {detailId && (
        <CustomerDetailDrawer
          id={detailId}
          onClose={() => {
            setDetailId(null);
            restoreFocus();
          }}
        />
      )}
      {action && (
        <ConfirmDialog
          title={
            action.kind === 'delete'
              ? '删除客户？'
              : action.customer.status === 'ACTIVE'
                ? '停用客户？'
                : '启用客户？'
          }
          danger={action.kind === 'delete'}
          pending={acting}
          confirmDisabled={actionUncertain}
          onCancel={() => {
            setAction(null);
            restoreFocus();
          }}
          onConfirm={() => {
            void confirm();
          }}
        >
          <p>{action.customer.name}</p>
          <p>
            {action.kind === 'delete'
              ? '删除后无法恢复，请确认。'
              : '状态修改后将同步更新客户档案。'}
          </p>
          {actionError && (
            <Alert role="alert" type="error" title={actionError} />
          )}
        </ConfirmDialog>
      )}
    </section>
  );
}
