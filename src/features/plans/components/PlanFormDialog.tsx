import { useEffect, useRef, useState } from 'react';
import { Alert, Form, Input, Select } from 'antd';
import type { Plan } from '@/shared/api/types';
import { ApiError } from '@/shared/api/api-error';
import { FormModal } from '@/shared/components/FormModal';
import {
  initialPlanForm,
  planFormSchema,
  type PlanFormValues,
} from '../model/plan-form';
const fields: (keyof PlanFormValues)[] = [
  'name',
  'description',
  'priceInput',
  'billingCycle',
  'featuresInput',
];
const fieldName = (name: unknown): name is keyof PlanFormValues =>
  typeof name === 'string' && fields.some((field) => field === name);
export function PlanFormDialog({
  plan,
  refreshError = false,
  onSave,
  onClose,
}: {
  plan?: Plan;
  refreshError?: boolean;
  onSave: (values: PlanFormValues) => Promise<void>;
  onClose: () => void;
}) {
  const [form] = Form.useForm<PlanFormValues>();
  const [initial] = useState(() => initialPlanForm(plan));
  const [dirty, setDirty] = useState(false),
    [pending, setPending] = useState(false),
    [error, setError] = useState(''),
    [uncertain, setUncertain] = useState(false);
  const locked = useRef(false),
    focusTarget = useRef<string | null>(null);
  useEffect(() => {
    if (!pending && focusTarget.current) {
      form.focusField(focusTarget.current);
      focusTarget.current = null;
    }
  }, [pending, form]);
  const submit = async () => {
    if (locked.current || uncertain || plan?.status === 'ARCHIVED') return;
    locked.current = true;
    setPending(true);
    setError('');
    try {
      const values: unknown = form.getFieldsValue(true);
      const result = planFormSchema.safeParse(values);
      form.setFields(fields.map((name) => ({ name, errors: [] })));
      if (!result.success) {
        form.setFields(
          result.error.issues.flatMap((issue) => {
            const name = issue.path[0];
            return fieldName(name) ? [{ name, errors: [issue.message] }] : [];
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
        ['network', 'timeout', 'contract'].includes(cause.kind)
      ) {
        setUncertain(true);
        setError(
          '保存结果暂不确定，请关闭后刷新核实，勿直接重复提交。输入已保留。',
        );
      } else if (
        cause instanceof ApiError &&
        cause.kind === 'http' &&
        cause.fieldErrors.length
      ) {
        form.setFields(
          cause.fieldErrors.flatMap((field) => {
            const name =
              field.field.replace(/^\//, '') === 'priceMinor'
                ? 'priceInput'
                : field.field.replace(/^\//, '') === 'features'
                  ? 'featuresInput'
                  : field.field.replace(/^\//, '');
            return fieldName(name) ? [{ name, errors: [field.message] }] : [];
          }),
        );
        setError('字段校验失败，输入已保留');
      } else
        setError(
          cause instanceof ApiError && cause.status === 409
            ? '套餐状态已变化或当前操作受限，请核实后重试；输入已保留'
            : cause instanceof ApiError && cause.status === 404
              ? '套餐已不存在，请关闭并刷新列表'
              : '保存失败，输入已保留，请稍后重试',
        );
    } finally {
      locked.current = false;
      setPending(false);
    }
  };
  return (
    <FormModal
      title={plan ? '编辑套餐' : '新增套餐'}
      dirty={dirty}
      pending={pending}
      submitDisabled={uncertain || plan?.status === 'ARCHIVED'}
      onSubmit={() => {
        void submit();
      }}
      onClose={onClose}
    >
      {refreshError && (
        <Alert
          role="alert"
          type="warning"
          title="后台套餐刷新失败，当前编辑内容已保留"
        />
      )}
      {plan?.status === 'ARCHIVED' && (
        <Alert
          role="alert"
          type="warning"
          title="归档套餐只读，请关闭并刷新列表"
        />
      )}
      <Form
        form={form}
        initialValues={initial}
        layout="vertical"
        disabled={pending}
        onValuesChange={() => setDirty(true)}
        onFinish={() => {
          void submit();
        }}
      >
        <Form.Item name="name" label="套餐名称" required>
          <Input autoFocus />
        </Form.Item>
        <Form.Item name="description" label="描述">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="priceInput" label="价格（USD）" required>
          <Input inputMode="decimal" placeholder="例如 29.99" />
        </Form.Item>
        <Form.Item name="billingCycle" label="计费周期" required>
          <Select
            aria-label="计费周期"
            disabled={pending || plan?.status === 'PUBLISHED'}
            virtual={false}
            options={[
              { value: 'MONTHLY', label: '每月' },
              { value: 'YEARLY', label: '每年' },
            ]}
          />
        </Form.Item>
        <Form.Item
          name="featuresInput"
          label="权益"
          extra="每行一项，空行忽略；最多20项，每项100字符"
        >
          <Input.TextArea rows={4} />
        </Form.Item>
        <button hidden type="submit" tabIndex={-1} aria-hidden="true" />
      </Form>
      {error && <Alert role="alert" type="error" title={error} />}
    </FormModal>
  );
}
