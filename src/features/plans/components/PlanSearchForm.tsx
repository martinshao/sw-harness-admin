import { useState } from 'react';
import { Button, Input, Select } from 'antd';
import type { PlanQuery } from '@/shared/api/types';
import { Icon } from '@/shared/components/Icon';
import { SearchForm } from '@/shared/components/SearchForm';
export function PlanSearchForm({
  query,
  onSearch,
}: {
  query: PlanQuery;
  onSearch: (next: PlanQuery) => void;
}) {
  const [keyword, setKeyword] = useState(query.keyword ?? ''),
    [status, setStatus] = useState(query.status),
    [cycle, setCycle] = useState(query.billingCycle);
  const submit = () =>
    onSearch({
      keyword: keyword.trim(),
      ...(status ? { status } : {}),
      ...(cycle ? { billingCycle: cycle } : {}),
    });
  return (
    <SearchForm onSubmit={submit}>
      <label className="search-field">
        套餐名称搜索
        <Input
          value={keyword}
          maxLength={100}
          onChange={(event) => setKeyword(event.target.value)}
          allowClear
        />
      </label>
      <label className="search-field">
        套餐状态
        <Select
          aria-label="套餐状态"
          virtual={false}
          value={status ?? ''}
          onChange={(value) =>
            setStatus(
              value === 'DRAFT' || value === 'PUBLISHED' || value === 'ARCHIVED'
                ? value
                : undefined,
            )
          }
          options={[
            { value: '', label: '全部状态' },
            { value: 'DRAFT', label: '草稿' },
            { value: 'PUBLISHED', label: '已发布' },
            { value: 'ARCHIVED', label: '已归档' },
          ]}
        />
      </label>
      <label className="search-field">
        周期筛选
        <Select
          aria-label="周期筛选"
          virtual={false}
          value={cycle ?? ''}
          onChange={(value) =>
            setCycle(
              value === 'MONTHLY' || value === 'YEARLY' ? value : undefined,
            )
          }
          options={[
            { value: '', label: '全部周期' },
            { value: 'MONTHLY', label: '每月' },
            { value: 'YEARLY', label: '每年' },
          ]}
        />
      </label>
      <Button type="primary" htmlType="submit" icon={<Icon name="search" />}>
        查询
      </Button>
      <Button
        icon={<Icon name="refresh" />}
        onClick={() => {
          setKeyword('');
          setStatus(undefined);
          setCycle(undefined);
          onSearch({});
        }}
      >
        重置
      </Button>
    </SearchForm>
  );
}
