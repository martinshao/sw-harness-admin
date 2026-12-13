import { MemoryStore, type MockStore } from './store/storage';
import { createRepositories } from './repositories';
import {
  createCustomerService,
  type ServiceClock,
} from './services/customers.service';
import { createPlanService } from './services/plans.service';
export type Scenario =
  | 'NORMAL'
  | 'EMPTY'
  | 'SLOW'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'DUPLICATE_EMAIL'
  | 'INVALID_TRANSITION'
  | 'NOT_FOUND'
  | 'INVALID_RESPONSE';
export function createMockRuntime(
  options: { store?: MockStore; clock?: ServiceClock; delayMs?: number } = {},
) {
  const store = options.store ?? new MemoryStore();
  const clock = options.clock ?? {
    now: () => new Date().toISOString(),
    id: () => crypto.randomUUID(),
  };
  const repositories = createRepositories(store);
  let scenario: Scenario = 'NORMAL';
  return {
    store,
    repositories,
    customers: createCustomerService(repositories.customers, clock),
    plans: createPlanService(repositories.plans, clock),
    delayMs: options.delayMs ?? 0,
    scenario: () => scenario,
    setScenario: (next: Scenario) => {
      scenario = next;
    },
    reset: () => {
      store.reset();
      scenario = 'NORMAL';
    },
  };
}
export type MockRuntime = ReturnType<typeof createMockRuntime>;
