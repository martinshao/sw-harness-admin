import { Table, type TableProps } from 'antd';
import { ErrorState } from './ErrorState';
export type DataTableProps<T extends object> = TableProps<T> & {
  refreshing?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
};
export function DataTable<T extends object>({
  refreshing = false,
  errorMessage,
  onRetry,
  ...props
}: DataTableProps<T>) {
  return (
    <div
      className="data-table"
      aria-busy={
        (typeof props.loading === 'object'
          ? props.loading.spinning !== false
          : Boolean(props.loading)) || refreshing
      }
    >
      {errorMessage && onRetry && (
        <ErrorState message={errorMessage} onRetry={onRetry} />
      )}
      {refreshing && (
        <p className="table-refresh-status" role="status">
          正在刷新列表，当前内容可能不是最新
        </p>
      )}
      <Table<T>
        bordered
        size="small"
        scroll={{ x: 960, y: 'max(220px, calc(100dvh - 450px))' }}
        {...props}
      />
    </div>
  );
}
