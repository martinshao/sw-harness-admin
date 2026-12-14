import { Descriptions, Drawer, Spin } from 'antd';
import { ApiError } from '@/shared/api/api-error';
import { ErrorState } from '@/shared/components/ErrorState';
import { formatPriceMinor } from '@/shared/lib/money';
import { usePlanQuery } from '../hooks/use-plans';
export function PlanDetailDrawer({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const query = usePlanQuery(id),
    plan = query.data;
  return (
    <Drawer open title="套餐详情" size={480} onClose={onClose}>
      {query.isPending ? (
        <Spin aria-label="正在加载套餐详情" />
      ) : query.isError ? (
        <ErrorState
          message={
            query.error instanceof ApiError && query.error.status === 404
              ? '套餐已不存在'
              : '套餐详情加载失败'
          }
          onRetry={() => {
            void query.refetch();
          }}
        />
      ) : (
        plan && (
          <Descriptions
            column={1}
            items={[
              { key: 'id', label: '套餐ID', children: plan.id },
              { key: 'name', label: '套餐名称', children: plan.name },
              {
                key: 'description',
                label: '描述',
                children: plan.description || '—',
              },
              {
                key: 'price',
                label: '价格',
                children: formatPriceMinor(plan.priceMinor) + ' USD',
              },
              {
                key: 'cycle',
                label: '计费周期',
                children: plan.billingCycle === 'MONTHLY' ? '每月' : '每年',
              },
              {
                key: 'features',
                label: '权益',
                children: plan.features.length ? (
                  <ul>
                    {plan.features.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  '—'
                ),
              },
              { key: 'status', label: '状态', children: plan.status },
              {
                key: 'created',
                label: '创建时间',
                children: new Date(plan.createdAt).toLocaleString('zh-CN'),
              },
              {
                key: 'updated',
                label: '更新时间',
                children: new Date(plan.updatedAt).toLocaleString('zh-CN'),
              },
            ]}
          />
        )
      )}
    </Drawer>
  );
}
