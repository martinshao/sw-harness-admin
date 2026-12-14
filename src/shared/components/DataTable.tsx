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
    <div aria-busy={Boolean(props.loading) || refreshing}>
      {errorMessage && onRetry && (
        <ErrorState message={errorMessage} onRetry={onRetry} />
      )}
      {refreshing && <p role="status">正在刷新列表，当前内容可能不是最新</p>}
      <Table<T> size="middle" scroll={{ x: 960 }} {...props} />
    </div>
  );
}
