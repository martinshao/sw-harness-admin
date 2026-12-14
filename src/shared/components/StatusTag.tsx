import { Tag } from 'antd';
export function StatusTag({
  active,
  children,
  tone,
}: {
  active?: boolean;
  tone?: 'success' | 'default' | 'warning' | 'processing';
  children: React.ReactNode;
}) {
  return <Tag color={tone ?? (active ? 'success' : 'default')}>{children}</Tag>;
}
