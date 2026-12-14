import { Modal } from 'antd';
import type { ReactNode } from 'react';
export function ConfirmDialog({
  title,
  children,
  pending,
  onConfirm,
  onCancel,
  danger = false,
  confirmDisabled = false,
}: {
  title: string;
  children: ReactNode;
  pending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
  confirmDisabled?: boolean;
}) {
  return (
    <Modal
      open
      title={title}
      okText="确认"
      cancelText="取消"
      onOk={onConfirm}
      onCancel={onCancel}
      confirmLoading={pending}
      cancelButtonProps={{ disabled: pending }}
      okButtonProps={{ danger, disabled: confirmDisabled }}
      closable={!pending}
      keyboard={!pending}
      mask={{ closable: !pending }}
      destroyOnHidden
    >
      {children}
    </Modal>
  );
}
