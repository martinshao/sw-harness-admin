import type {
  Customer,
  CustomerCreate,
  CustomerUpdate,
  CustomerQuery,
} from '@/shared/api/types';
import { validateSchema } from '@/shared/api/contract-validator';
import type { Repository } from '../repositories';
import { MockError } from '../utils/mock-error';
import { paginate } from '../utils/pagination';
export interface ServiceClock {
  now(): string;
  id(): string;
}
export function createCustomerService(
  repo: Repository<Customer>,
  clock: ServiceClock,
) {
  const get = (id: string) => {
    const customer = repo.findById(id);
    if (!customer)
      throw new MockError(404, 'CUSTOMER_NOT_FOUND', 'Customer does not exist');
    return customer;
  };
  const unique = (email: string, self?: string) => {
    if (
      repo
        .all()
        .some(
          (customer) =>
            customer.id !== self &&
            customer.email.toLowerCase() === email.toLowerCase(),
        )
    )
      throw new MockError(
        409,
        'CUSTOMER_EMAIL_DUPLICATED',
        'Customer email already exists',
        [{ field: 'email', message: 'Email already exists' }],
      );
  };
  const normalize = (input: CustomerUpdate): CustomerUpdate => ({
    ...input,
    ...(input.name !== undefined ? { name: input.name.trim() } : {}),
    ...(input.contactName !== undefined
      ? { contactName: input.contactName.trim() }
      : {}),
    ...(input.email !== undefined
      ? { email: input.email.trim().toLowerCase() }
      : {}),
    ...(input.phone !== undefined
      ? { phone: input.phone?.trim() || null }
      : {}),
    ...(input.remark !== undefined
      ? { remark: input.remark?.trim() || null }
      : {}),
  });
  return {
    list: (query: CustomerQuery) => paginate(repo.all(), query),
    get,
    create(input: CustomerCreate) {
      const normalized = { ...input, ...normalize(input) };
      validateSchema('CreateCustomerRequest', normalized);
      unique(normalized.email);
      const timestamp = clock.now();
      const candidate: Customer = {
        ...normalized,
        id: clock.id(),
        status: input.status ?? 'ACTIVE',
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      validateSchema('Customer', candidate);
      return repo.insert(candidate);
    },
    update(id: string, input: CustomerUpdate) {
      const original = get(id),
        normalized = normalize(input);
      validateSchema('UpdateCustomerRequest', normalized);
      if (normalized.email !== undefined) unique(normalized.email, id);
      const candidate = { ...original, ...normalized, updatedAt: clock.now() };
      validateSchema('Customer', candidate);
      return repo.update(candidate);
    },
    status(id: string, status: Customer['status']) {
      validateSchema('CustomerStatus', status);
      return repo.update({ ...get(id), status, updatedAt: clock.now() });
    },
    remove(id: string) {
      get(id);
      repo.remove(id);
    },
  };
}
