import { useState } from 'react';
import { Button, Input, Select } from 'antd';
import type { CustomerQuery } from '@/shared/api/types';
import { Icon } from '@/shared/components/Icon';
import { SearchForm } from '@/shared/components/SearchForm';
export function CustomerSearchForm({
  query,
  onSearch,
}: {
  query: CustomerQuery;
  onSearch: (keyword: string, status: CustomerQuery['status']) => void;
}) {
  const [keyword, setKeyword] = useState(query.keyword ?? '');
  const [status, setStatus] = useState(query.status);
  return (
    <SearchForm
      onSubmit={() =>
        onSearch(Array.from(keyword.trim()).slice(0, 100).join(''), status)
      }
    >
      <label className="search-field">
        企业名称搜索
        <Input
          value={keyword}
          placeholder="按企业名称搜索"
          maxLength={100}
          onChange={(event) => setKeyword(event.target.value)}
          allowClear
        />
      </label>
      <label className="search-field">
        客户状态
        <Select
          aria-label="客户状态"
          virtual={false}
          value={status ?? ''}
          onChange={(value) =>
            setStatus(
              value === 'ACTIVE' || value === 'INACTIVE' ? value : undefined,
            )
          }
          options={[
            { value: '', label: '全部状态' },
            { value: 'ACTIVE', label: '启用' },
            { value: 'INACTIVE', label: '停用' },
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
          onSearch('', undefined);
        }}
      >
        重置
      </Button>
    </SearchForm>
  );
}
