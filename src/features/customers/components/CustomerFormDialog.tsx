import { useEffect, useRef, useState } from 'react';
import { Alert, Form, Input, Select } from 'antd';
import { ApiError } from '@/shared/api/api-error';
import type { Customer } from '@/shared/api/types';
import { FormModal } from '@/shared/components/FormModal';
import {
  customerFormSchema,
  emptyCustomerForm,
  type CustomerFormValues,
} from '../model/customer-form';
const formFields: (keyof CustomerFormValues)[] = [
  'name',
  'contactName',
  'email',
  'phone',
  'remark',
  'status',
];
const isFormField = (name: unknown): name is keyof CustomerFormValues =>
  typeof name === 'string' && formFields.some((field) => field === name);
export function CustomerFormDialog({
  customer,
  refreshError = false,
  onSave,
  onClose,
}: {
  customer?: Customer;
  refreshError?: boolean;
  onSave: (values: CustomerFormValues) => Promise<void>;
  onClose: () => void;
}) {
  const [form] = Form.useForm<CustomerFormValues>();
  const [initial] = useState<CustomerFormValues>(() =>
    customer
      ? {
          ...customer,
          phone: customer.phone ?? '',
          remark: customer.remark ?? '',
        }
      : emptyCustomerForm,
  );
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const locked = useRef(false);
  const focusTarget = useRef<string | null>(null);
  useEffect(() => {
    if (!pending && focusTarget.current) {
      form.focusField(focusTarget.current);
      focusTarget.current = null;
    }
  }, [pending, form]);
  const submit = async () => {
    if (locked.current || uncertain) return;
    locked.current = true;
    setPending(true);
    setError('');
    try {
      const values: unknown = form.getFieldsValue(true);
      const result = customerFormSchema.safeParse(values);
      form.setFields(formFields.map((name) => ({ name, errors: [] })));
      if (!result.success) {
        form.setFields(
          result.error.issues.flatMap((issue) => {
            const name = issue.path[0];
            return isFormField(name) ? [{ name, errors: [issue.message] }] : [];
          }),
        );
        const first = result.error.issues[0]?.path[0];
        if (typeof first === 'string') form.focusField(first);
        return;
      }
      await onSave(result.data);
      onClose();
    } catch (cause) {
      if (cause instanceof ApiError && cause.kind === 'cancelled') return;
      if (
        cause instanceof ApiError &&
        cause.code === 'CUSTOMER_EMAIL_DUPLICATED'
      ) {
        form.setFields([{ name: 'email', errors: ['该邮箱已被其他客户使用'] }]);
        focusTarget.current = 'email';
      } else if (
        cause instanceof ApiError &&
        cause.kind === 'http' &&
        cause.fieldErrors.length
      ) {
        form.setFields(
          cause.fieldErrors.flatMap((field) => {
            const name = field.field.replace(/^\//, '');
            return isFormField(name) ? [{ name, errors: [field.message] }] : [];
          }),
        );
        setError('资料校验失败，请检查字段');
      } else if (
        cause instanceof ApiError &&
        (cause.kind === 'network' ||
          cause.kind === 'timeout' ||
          cause.kind === 'contract')
      ) {
        setUncertain(true);
        setError(
          '保存结果暂不确定。请关闭后刷新列表核实结果，再决定是否重新操作。当前输入仍保留。',
        );
      } else
        setError(
          cause instanceof ApiError && cause.status === 404
            ? '客户已不存在，请关闭并刷新列表'
            : '保存失败，输入已保留，请稍后重试',
        );
    } finally {
      locked.current = false;
      setPending(false);
    }
  };
  return (
    <FormModal
      title={customer ? '编辑客户' : '新增客户'}
      dirty={dirty}
      pending={pending}
      submitDisabled={uncertain}
      onSubmit={() => {
        void submit();
      }}
      onClose={onClose}
    >
      {refreshError && (
        <Alert
          role="alert"
          type="warning"
          title="后台资料刷新失败，当前编辑内容已保留"
        />
      )}
      <Form
        form={form}
        layout="vertical"
        initialValues={initial}
        disabled={pending}
        onValuesChange={() => setDirty(true)}
        onFinish={() => {
          void submit();
        }}
      >
        <Form.Item name="name" label="企业名称" required>
          <Input autoFocus autoComplete="organization" />
        </Form.Item>
        <Form.Item name="contactName" label="联系人" required>
          <Input autoComplete="name" />
        </Form.Item>
        <Form.Item name="email" label="邮箱" required>
          <Input autoComplete="email" />
        </Form.Item>
        <Form.Item name="phone" label="电话">
          <Input autoComplete="tel" />
        </Form.Item>
        <Form.Item name="remark" label="备注">
          <Input.TextArea rows={3} />
        </Form.Item>
        {!customer && (
          <Form.Item name="status" label="客户状态">
            <Select
              options={[
                { value: 'ACTIVE', label: '启用' },
                { value: 'INACTIVE', label: '停用' },
              ]}
            />
          </Form.Item>
        )}
        <button hidden type="submit" aria-hidden="true" tabIndex={-1} />
      </Form>
      {error && <Alert role="alert" type="error" title={error} />}
    </FormModal>
  );
}
