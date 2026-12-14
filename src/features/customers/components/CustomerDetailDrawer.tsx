import { Descriptions, Drawer, Spin } from 'antd';
import { ErrorState } from '@/shared/components/ErrorState';
import { StatusTag } from '@/shared/components/StatusTag';
import { CopyEmailButton } from './CopyEmailButton';
import { useCustomerQuery } from '../hooks/use-customers';
export function CustomerDetailDrawer({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const query = useCustomerQuery(id);
  const customer = query.data;
  return (
    <Drawer open title="客户详情" onClose={onClose} size={480}>
      {query.isPending ? (
        <Spin aria-label="正在加载客户详情" />
      ) : query.isError ? (
        <ErrorState
          message={
            query.error instanceof Error &&
            'status' in query.error &&
            query.error.status === 404
              ? '客户已不存在'
              : '详情加载失败'
          }
          onRetry={() => {
            void query.refetch();
          }}
        />
      ) : (
        customer && (
          <Descriptions
            column={1}
            items={[
              { key: 'id', label: '客户 ID', children: customer.id },
              { key: 'name', label: '企业名称', children: customer.name },
              {
                key: 'contact',
                label: '联系人',
                children: customer.contactName,
              },
              {
                key: 'email',
                label: '邮箱',
                children: (
                  <>
                    {customer.email}
                    <CopyEmailButton email={customer.email} />
                  </>
                ),
              },
              { key: 'phone', label: '电话', children: customer.phone || '—' },
              {
                key: 'remark',
                label: '备注',
                children: customer.remark || '—',
              },
              {
                key: 'status',
                label: '状态',
                children: (
                  <StatusTag active={customer.status === 'ACTIVE'}>
                    {customer.status === 'ACTIVE' ? '启用' : '停用'}
                  </StatusTag>
                ),
              },
              {
                key: 'created',
                label: '创建时间',
                children: new Date(customer.createdAt).toLocaleString('zh-CN'),
              },
              {
                key: 'updated',
                label: '更新时间',
                children: new Date(customer.updatedAt).toLocaleString('zh-CN'),
              },
            ]}
          />
        )
      )}
    </Drawer>
  );
}
