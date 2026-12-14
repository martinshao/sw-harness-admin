import { Alert, Button } from 'antd';
export function ErrorState({
  message = '请求失败，请重试',
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <Alert
      role="alert"
      type="error"
      title={message}
      action={<Button onClick={onRetry}>重试</Button>}
    />
  );
}
