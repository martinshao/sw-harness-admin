import { createMockServer } from '../../src/mocks/server';
import { createApiClient } from '../../src/shared/api/client';
import {
  resolveOperation,
  validateResponse,
} from '../../src/shared/api/contract-validator';
export function contractHarness() {
  const mock = createMockServer();
  const client = createApiClient({ baseUrl: 'http://localhost/api/v1' });
  async function call<T = unknown>(
    method: string,
    resource: string,
    body?: unknown,
  ) {
    const url = 'http://localhost/api/v1/' + resource;
    const response = await fetch(url, {
      method,
      ...(body !== undefined
        ? {
            body: JSON.stringify(body),
            headers: { 'content-type': 'application/json' },
          }
        : {}),
    });
    const payload = await validateResponse(
      resolveOperation(method, url).operation,
      response,
    );
    // Operation schema is validated before the test selects its expected generated DTO.
    return { response, data: payload as T };
  }
  return { ...mock, client, call };
}
export const customerId = (n = 1) =>
  '10000000-0000-4000-8000-' + String(n).padStart(12, '0');
export const planId = (n = 1) =>
  '20000000-0000-4000-8000-' + String(n).padStart(12, '0');
export const newCustomer = () => ({
  name: 'New Company',
  contactName: 'New Contact',
  email: 'new@example.test',
});
export const newPlan = () => ({
  name: 'New Plan',
  priceMinor: 2999,
  currency: 'USD',
  billingCycle: 'MONTHLY',
});
