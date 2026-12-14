import { z } from 'zod';
import formatModule from 'ajv-formats/dist/formats.js';
import type { CustomerCreate, CustomerUpdate } from '@/shared/api/types';
const text = (min: number, max: number, label: string) =>
  z
    .string()
    .trim()
    .refine(
      (value) =>
        Array.from(value).length >= min && Array.from(value).length <= max,
      `${label}须为 ${min}—${max} 个字符`,
    );
export const customerFormSchema = z.object({
  name: text(2, 100, '企业名称'),
  contactName: text(1, 50, '联系人'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, '邮箱最多 254 个字符')
    .refine((value) => {
      const pattern = formatModule.fullFormats.email;
      return pattern instanceof RegExp && pattern.test(value);
    }, '请输入有效邮箱'),
  phone: text(0, 32, '电话'),
  remark: text(0, 500, '备注'),
  status: z.enum(['ACTIVE', 'INACTIVE']),
});
export type CustomerFormValues = z.input<typeof customerFormSchema>;
export const emptyCustomerForm: CustomerFormValues = {
  name: '',
  contactName: '',
  email: '',
  phone: '',
  remark: '',
  status: 'ACTIVE',
};
export function createCustomerBody(values: CustomerFormValues): CustomerCreate {
  const parsed = customerFormSchema.parse(values);
  return {
    ...parsed,
    phone: parsed.phone || null,
    remark: parsed.remark || null,
  };
}
export function updateCustomerBody(values: CustomerFormValues): CustomerUpdate {
  const body = createCustomerBody(values);
  return {
    name: body.name,
    contactName: body.contactName,
    email: body.email,
    phone: body.phone ?? null,
    remark: body.remark ?? null,
  };
}
