import { useId, useState, type ReactNode, type SubmitEvent } from 'react';
import { Button } from 'antd';
import { Icon } from './Icon';
export function SearchForm({
  children,
  onSubmit,
}: {
  children: ReactNode;
  onSubmit: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const fieldsId = useId();
  return (
    <form
      className="search-form"
      aria-label="查询条件"
      onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="search-form-heading">
        <span>
          <Icon name="search" size={15} />
          筛选条件
        </span>
        <Button
          size="small"
          type="text"
          className="filter-toggle"
          aria-expanded={!collapsed}
          aria-controls={fieldsId}
          onClick={() => setCollapsed((value) => !value)}
        >
          {collapsed ? '展开筛选' : '收起筛选'}
          <Icon
            name="chevron"
            size={13}
            style={{ transform: collapsed ? 'none' : 'rotate(180deg)' }}
          />
        </Button>
      </div>
      <fieldset id={fieldsId} className="search-fields" hidden={collapsed}>
        {children}
      </fieldset>
      {collapsed && (
        <p className="collapsed-filter-hint">
          筛选已收起，当前查询条件保持不变
        </p>
      )}
    </form>
  );
}
