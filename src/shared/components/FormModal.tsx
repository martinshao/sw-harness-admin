import { useState, type ReactNode } from 'react';
import { Modal } from 'antd';
import { ConfirmDialog } from './ConfirmDialog';
export function FormModal({
  title,
  children,
  dirty,
  pending,
  onSubmit,
  onClose,
  submitDisabled = false,
}: {
  title: string;
  children: ReactNode;
  dirty: boolean;
  pending: boolean;
  onSubmit: () => void;
  onClose: () => void;
  submitDisabled?: boolean;
}) {
  const [discard, setDiscard] = useState(false);
  const close = () => {
    if (!pending) {
      if (dirty) setDiscard(true);
      else onClose();
    }
  };
  return (
    <>
      <Modal
        open
        title={title}
        okText="保存"
        cancelText="取消"
        onOk={onSubmit}
        onCancel={close}
        confirmLoading={pending}
        okButtonProps={{ disabled: submitDisabled }}
        cancelButtonProps={{ disabled: pending }}
        closable={!pending}
        keyboard={!pending}
        mask={{ closable: !pending }}
        destroyOnHidden
      >
        {children}
      </Modal>
      {discard && (
        <ConfirmDialog
          title="放弃未保存的修改？"
          pending={false}
          onConfirm={onClose}
          onCancel={() => setDiscard(false)}
        >
          关闭后将丢弃当前输入。
        </ConfirmDialog>
      )}
    </>
  );
}
