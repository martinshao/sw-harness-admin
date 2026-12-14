import { Tag } from 'antd';
export function StatusTag({
  active,
  children,
}: {
  active: boolean;
  children: React.ReactNode;
}) {
  return <Tag color={active ? 'success' : 'default'}>{children}</Tag>;
}
