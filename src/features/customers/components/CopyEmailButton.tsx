import { useRef, useState } from 'react';
import { App, Button } from 'antd';
export function CopyEmailButton({ email }: { email: string }) {
  const { message } = App.useApp();
  const [pending, setPending] = useState(false);
  const locked = useRef(false);
  const copy = async () => {
    if (locked.current) return;
    locked.current = true;
    setPending(true);
    try {
      await navigator.clipboard.writeText(email);
      void message.success('邮箱已复制');
    } catch {
      void message.error('复制失败，请手动选择邮箱复制');
    } finally {
      locked.current = false;
      setPending(false);
    }
  };
  return (
    <Button
      type="link"
      loading={pending}
      onClick={() => {
        void copy();
      }}
      aria-label="复制客户邮箱"
    >
      复制邮箱
    </Button>
  );
}
