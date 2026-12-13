import type {
  Plan,
  PlanCreate,
  PlanUpdate,
  PlanQuery,
} from '@/shared/api/types';
import { validateSchema } from '@/shared/api/contract-validator';
import type { Repository } from '../repositories';
import { MockError } from '../utils/mock-error';
import { paginate } from '../utils/pagination';
import type { ServiceClock } from './customers.service';
export function createPlanService(repo: Repository<Plan>, clock: ServiceClock) {
  const get = (id: string) => {
    const plan = repo.findById(id);
    if (!plan)
      throw new MockError(404, 'PLAN_NOT_FOUND', 'Plan does not exist');
    return plan;
  };
  const normalize = <T extends PlanCreate | PlanUpdate>(input: T): T => ({
    ...input,
    ...(input.name !== undefined ? { name: input.name.trim() } : {}),
    ...(input.description !== undefined
      ? { description: input.description?.trim() || null }
      : {}),
  });
  return {
    list: (query: PlanQuery) => paginate(repo.all(), query),
    get,
    create(input: PlanCreate) {
      const normalized = normalize(input);
      validateSchema('CreatePlanRequest', normalized);
      const timestamp = clock.now();
      return repo.insert({
        ...normalized,
        id: clock.id(),
        status: 'DRAFT',
        features: input.features ?? [],
        createdAt: timestamp,
        updatedAt: timestamp,
      });
    },
    update(id: string, input: PlanUpdate) {
      const original = get(id);
      if (original.status === 'ARCHIVED')
        throw new MockError(
          409,
          'PLAN_UPDATE_FORBIDDEN',
          'Archived plan is read-only',
        );
      if (
        original.status === 'PUBLISHED' &&
        input.billingCycle !== undefined &&
        input.billingCycle !== original.billingCycle
      )
        throw new MockError(
          409,
          'PLAN_BILLING_CYCLE_LOCKED',
          'Published plan billing cycle is locked',
        );
      const normalized = normalize(input);
      validateSchema('UpdatePlanRequest', normalized);
      return repo.update({
        ...original,
        ...normalized,
        updatedAt: clock.now(),
      });
    },
    publish(id: string) {
      const original = get(id);
      if (original.status !== 'DRAFT')
        throw new MockError(
          409,
          'PLAN_INVALID_TRANSITION',
          'Only draft plans can be published',
        );
      return repo.update({
        ...original,
        status: 'PUBLISHED',
        updatedAt: clock.now(),
      });
    },
    archive(id: string) {
      const original = get(id);
      if (original.status !== 'PUBLISHED')
        throw new MockError(
          409,
          'PLAN_INVALID_TRANSITION',
          'Only published plans can be archived',
        );
      return repo.update({
        ...original,
        status: 'ARCHIVED',
        updatedAt: clock.now(),
      });
    },
    remove(id: string) {
      const original = get(id);
      if (original.status === 'PUBLISHED')
        throw new MockError(
          409,
          'PLAN_DELETE_FORBIDDEN',
          'Published plans cannot be deleted',
        );
      repo.remove(id);
    },
  };
}
