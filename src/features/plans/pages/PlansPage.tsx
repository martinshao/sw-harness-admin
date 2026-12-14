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
import type { Plan, PlanQuery } from '@/shared/api/types';
import { ApiError } from '@/shared/api/api-error';
import { Icon } from '@/shared/components/Icon';
import { PageHeader } from '@/shared/components/PageHeader';
import { DataTable } from '@/shared/components/DataTable';
import { StatusTag } from '@/shared/components/StatusTag';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog';
import { ErrorState } from '@/shared/components/ErrorState';
import { formatPriceMinor } from '@/shared/lib/money';
import {
  usePlanMutations,
  usePlanQuery,
  usePlansQuery,
} from '../hooks/use-plans';
import { readPlanQuery, writePlanQuery } from '../model/url-query';
import {
  createPlanBody,
  updatePlanBody,
  type PlanFormValues,
} from '../model/plan-form';
import { PlanFormDialog } from '../components/PlanFormDialog';
import { PlanSearchForm } from '../components/PlanSearchForm';
import { PlanDetailDrawer } from '../components/PlanDetailDrawer';
type Editor = { kind: 'create' } | { kind: 'edit'; id: string };
type Action = { kind: 'publish' | 'archive' | 'remove'; plan: Plan };
const labels = { DRAFT: '草稿', PUBLISHED: '已发布', ARCHIVED: '已归档' };
const actionLabels = {
  publish: '发布套餐',
  archive: '归档套餐',
  remove: '删除套餐',
};
export function PlansPage() {
  const { message } = App.useApp();
  const [comfortable, setComfortable] = useState(false);
  const [params, setParams] = useSearchParams();
  const query = readPlanQuery(params),
    canonical = writePlanQuery(query).toString();
  const [editor, setEditor] = useState<Editor | null>(null),
    [detail, setDetail] = useState<string | null>(null),
    [action, setAction] = useState<Action | null>(null),
    [acting, setActing] = useState(false),
    [actionError, setActionError] = useState(''),
    [uncertain, setUncertain] = useState(false),
    [refreshFailed, setRefreshFailed] = useState(false);
  const lock = useRef(false),
    trigger = useRef<HTMLElement | null>(null);
  const list = usePlansQuery(query),
    editing = usePlanQuery(editor?.kind === 'edit' ? editor.id : null),
    mutations = usePlanMutations(() => setRefreshFailed(true));
  useEffect(() => {
    if (params.toString() !== canonical)
      setParams(new URLSearchParams(canonical), {
        replace: true,
        preventScrollReset: true,
      });
  }, [canonical, params, setParams]);
  const lastPage = list.data
    ? Math.max(1, Math.ceil(list.data.total / query.pageSize))
    : query.page;
  useEffect(() => {
    if (
      list.isSuccess &&
      !list.isFetching &&
      !list.isPlaceholderData &&
      query.page > lastPage
    ) {
      const next = readPlanQuery(params);
      next.page = lastPage;
      setParams(writePlanQuery(next), {
        replace: true,
        preventScrollReset: true,
      });
    }
  }, [
    list.isSuccess,
    list.isFetching,
    list.isPlaceholderData,
    query.page,
    lastPage,
    params,
    setParams,
  ]);
  const change = (next: PlanQuery) =>
    setParams(writePlanQuery(next), { preventScrollReset: true });
  const remember = () => {
    trigger.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  };
  const restore = () =>
    requestAnimationFrame(() => {
      if (trigger.current?.isConnected) trigger.current.focus();
      else document.getElementById('main-content')?.focus();
    });
  const closeEditor = () => {
    setEditor(null);
    restore();
  };
  const save = async (values: PlanFormValues) => {
    if (editor?.kind === 'edit' && editing.data)
      await mutations.update.mutateAsync({
        id: editor.id,
        body: updatePlanBody(values, editing.data),
      });
    else if (editor?.kind === 'create')
      await mutations.create.mutateAsync(createPlanBody(values));
    else throw new Error('Plan detail is not ready');
    void message.success('套餐已保存');
  };
  const confirm = async () => {
    if (!action || lock.current || uncertain) return;
    lock.current = true;
    setActing(true);
    setActionError('');
    try {
      await mutations[action.kind].mutateAsync(action.plan.id);
      void message.success('套餐操作成功');
      setAction(null);
      restore();
    } catch (error) {
      if (error instanceof ApiError && error.kind === 'cancelled') return;
      if (
        error instanceof ApiError &&
        ['network', 'timeout', 'contract'].includes(error.kind)
      ) {
        setUncertain(true);
        setActionError('操作结果暂不确定，请取消后刷新核实，勿重复提交。');
      } else if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        setActionError('套餐不存在或状态已变化，请取消并刷新列表');
        void list.refetch();
      } else setActionError('操作失败，原记录保留，请稍后重试');
    } finally {
      lock.current = false;
      setActing(false);
    }
  };
  const startAction = (kind: Action['kind'], plan: Plan) => {
    remember();
    setActionError('');
    setUncertain(false);
    setAction({ kind, plan });
  };
  const columns: TableProps<Plan>['columns'] = [
    {
      title: '#',
      key: 'number',
      width: 48,
      align: 'center',
      render: (_value: unknown, _record, index) =>
        (query.page - 1) * query.pageSize + index + 1,
    },
    {
      title: '套餐名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (_value: unknown, plan) => (
        <Button
          className="resource-name"
          type="link"
          onClick={() => {
            remember();
            setDetail(plan.id);
          }}
        >
          {plan.name}
        </Button>
      ),
    },
    {
      title: '价格（USD）',
      dataIndex: 'priceMinor',
      key: 'price',
      width: 140,
      render: (value: number) => formatPriceMinor(value),
    },
    {
      title: '计费周期',
      key: 'cycle',
      width: 100,
      render: (_value: unknown, plan) =>
        plan.billingCycle === 'MONTHLY' ? '每月' : '每年',
    },
    {
      title: '状态',
      key: 'status',
      width: 100,
      render: (_value: unknown, plan) => (
        <StatusTag
          tone={
            plan.status === 'PUBLISHED'
              ? 'success'
              : plan.status === 'DRAFT'
                ? 'processing'
                : 'default'
          }
        >
          {labels[plan.status]}
        </StatusTag>
      ),
    },
    {
      title: '创建时间',
      key: 'createdAt',
      width: 140,
      sorter: true,
      sortDirections: ['ascend', 'descend', 'ascend'],
      sortOrder: query.sortOrder === 'asc' ? 'ascend' : 'descend',
      render: (_value: unknown, plan) =>
        new Date(plan.createdAt).toLocaleDateString('zh-CN'),
    },
    {
      title: '操作',
      key: 'action',
      width: 260,
      render: (_value: unknown, plan) => (
        <Space size={0} wrap>
          <Button
            type="link"
            onClick={() => {
              remember();
              setDetail(plan.id);
            }}
          >
            详情
          </Button>
          {plan.status !== 'ARCHIVED' && (
            <Button
              type="link"
              disabled={acting}
              onClick={() => {
                remember();
                setEditor({ kind: 'edit', id: plan.id });
              }}
            >
              编辑
            </Button>
          )}
          {plan.status === 'DRAFT' && (
            <Button
              type="link"
              disabled={acting}
              onClick={() => startAction('publish', plan)}
            >
              发布
            </Button>
          )}
          {plan.status === 'PUBLISHED' && (
            <Button
              type="link"
              disabled={acting}
              onClick={() => startAction('archive', plan)}
            >
              归档
            </Button>
          )}
          {plan.status !== 'PUBLISHED' && (
            <Button
              type="link"
              danger
              disabled={acting}
              onClick={() => startAction('remove', plan)}
            >
              删除
            </Button>
          )}
        </Space>
      ),
    },
  ];
  return (
    <section aria-label="套餐管理内容" className="resource-panel">
      <PlanSearchForm
        key={`${query.keyword}/${query.status ?? ''}/${query.billingCycle ?? ''}`}
        query={query}
        onSearch={(next) => {
          const { pageSize, sortOrder } = query;
          change({ ...next, page: 1, pageSize, sortOrder });
        }}
      />
      <div className="resource-table-card">
        <PageHeader
          title="套餐列表"
          description="维护定价与权益，管理套餐发布状态"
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
                  remember();
                  setEditor({ kind: 'create' });
                }}
              >
                新增套餐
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
        <DataTable<Plan>
          rowKey="id"
          size={comfortable ? 'middle' : 'small'}
          columns={columns}
          dataSource={list.data?.items ?? []}
          loading={list.isPending}
          refreshing={list.isFetching && !list.isPending}
          {...(list.isError
            ? {
                errorMessage: '套餐列表加载失败，已有数据可能不是最新',
                onRetry: () => {
                  void list.refetch();
                },
              }
            : {})}
          locale={{
            emptyText: list.isPending ? (
              '正在加载套餐…'
            ) : list.isError ? (
              '暂时无法获取套餐'
            ) : (
              <Empty
                description={
                  query.keyword || query.status || query.billingCycle
                    ? '没有符合条件的套餐'
                    : '暂无套餐，点击新增套餐开始'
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
            showTotal: (total) => `共 ${total} 个套餐`,
          }}
          onChange={(pagination, _filters, sorter, extra) => {
            const sort = Array.isArray(sorter) ? sorter[0] : sorter;
            change({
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
        <PlanFormDialog onSave={save} onClose={closeEditor} />
      )}
      {editor?.kind === 'edit' &&
        (editing.data ? (
          <PlanFormDialog
            key={editor.id}
            plan={editing.data}
            refreshError={editing.isError}
            onSave={save}
            onClose={closeEditor}
          />
        ) : (
          <Modal open title="编辑套餐" footer={null} onCancel={closeEditor}>
            {editing.isPending ? (
              <Spin aria-label="正在加载套餐资料" />
            ) : (
              <ErrorState
                message={
                  editing.error instanceof ApiError &&
                  editing.error.status === 404
                    ? '套餐已不存在'
                    : '套餐资料加载失败'
                }
                onRetry={() => {
                  void editing.refetch();
                }}
              />
            )}
          </Modal>
        ))}
      {detail && (
        <PlanDetailDrawer
          id={detail}
          onClose={() => {
            setDetail(null);
            restore();
          }}
        />
      )}
      {action && (
        <ConfirmDialog
          title={`${actionLabels[action.kind]}？`}
          pending={acting}
          confirmDisabled={uncertain}
          danger={action.kind === 'remove'}
          onConfirm={() => {
            void confirm();
          }}
          onCancel={() => {
            setAction(null);
            restore();
          }}
        >
          <p>{action.plan.name}</p>
          <p>
            {action.kind === 'remove'
              ? '删除后无法恢复，请确认。'
              : action.kind === 'archive'
                ? '归档后只读且不能重新发布。'
                : '发布后计费周期不可更改。'}
          </p>
          {actionError && (
            <Alert role="alert" type="error" title={actionError} />
          )}
        </ConfirmDialog>
      )}
    </section>
  );
}
