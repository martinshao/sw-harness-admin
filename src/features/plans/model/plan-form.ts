import { z } from 'zod';
import type { Plan, PlanCreate, PlanUpdate } from '@/shared/api/types';
import { formatPriceMinor, parsePriceMinor } from '@/shared/lib/money';
const length = (value: string) => Array.from(value).length;
export function planFeatures(value: string) {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}
export const planFormSchema = z.object({
  name: z
    .string()
    .trim()
    .refine(
      (value) => length(value) >= 2 && length(value) <= 50,
      '名称须为 2—50 个字符',
    ),
  description: z
    .string()
    .trim()
    .refine((value) => length(value) <= 500, '描述最多 500 个字符'),
  priceInput: z.string().refine((value) => {
    try {
      parsePriceMinor(value);
      return true;
    } catch {
      return false;
    }
  }, '请输入非负、最多两位小数且未超过安全范围的 USD 金额'),
  billingCycle: z.enum(['MONTHLY', 'YEARLY']),
  featuresInput: z.string().refine((value) => {
    const items = planFeatures(value);
    return items.length <= 20 && items.every((item) => length(item) <= 100);
  }, '权益最多 20 项，每项最多 100 个字符'),
});
export type PlanFormValues = z.input<typeof planFormSchema>;
export function initialPlanForm(plan?: Plan): PlanFormValues {
  return {
    name: plan?.name ?? '',
    description: plan?.description ?? '',
    priceInput: plan ? formatPriceMinor(plan.priceMinor).slice(1) : '',
    billingCycle: plan?.billingCycle ?? 'MONTHLY',
    featuresInput: plan?.features.join('\n') ?? '',
  };
}
export function createPlanBody(values: PlanFormValues): PlanCreate {
  const parsed = planFormSchema.parse(values);
  return {
    name: parsed.name,
    description: parsed.description || null,
    priceMinor: parsePriceMinor(parsed.priceInput),
    currency: 'USD',
    billingCycle: parsed.billingCycle,
    features: planFeatures(parsed.featuresInput),
  };
}
export function updatePlanBody(values: PlanFormValues, plan: Plan): PlanUpdate {
  const body: PlanUpdate = createPlanBody(values);
  if (plan.status === 'PUBLISHED') delete body.billingCycle;
  return body;
}
