import type { components, operations } from '../../../contracts/generated/api';
export type Customer = components['schemas']['Customer'];
export type Plan = components['schemas']['Plan'];
export type CustomerCreate = components['schemas']['CreateCustomerRequest'];
export type CustomerUpdate = components['schemas']['UpdateCustomerRequest'];
export type PlanCreate = components['schemas']['CreatePlanRequest'];
export type PlanUpdate = components['schemas']['UpdatePlanRequest'];
export type CustomerQuery = NonNullable<
  operations['listCustomers']['parameters']['query']
>;
export type PlanQuery = NonNullable<
  operations['listPlans']['parameters']['query']
>;
