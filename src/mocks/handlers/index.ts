import { http, HttpResponse, delay, type UnhandledFrameHandle } from 'msw';
import {
  operations,
  validateRequest,
  validateResponse,
  ContractViolation,
} from '@/shared/api/contract-validator';
import type {
  Customer,
  CustomerCreate,
  CustomerUpdate,
  PlanCreate,
  PlanUpdate,
} from '@/shared/api/types';
import type { MockRuntime } from '../create-mock-runtime';
import { MockError } from '../utils/mock-error';

export function createHandlers(
  runtime: MockRuntime,
  baseUrl = 'http://localhost/api/v1',
) {
  const base = baseUrl.replace(/\/$/, ''),
    basePath = new URL(base).pathname;
  return operations.map((operation) =>
    http.all(
      base + operation.path.replace(/\{([^}]+)\}/g, ':$1'),
      async ({ request }) => {
        if (request.method !== operation.method) return;
        const requestId = crypto.randomUUID();
        const errorResponse = (error: MockError) =>
          HttpResponse.json(
            {
              code: error.code,
              message: error.message,
              fieldErrors: error.fieldErrors,
              requestId,
            },
            { status: error.status, headers: { 'x-request-id': requestId } },
          );
        let validatingResponse = false;
        try {
          const input = await validateRequest(request, basePath),
            id = input.path.id ?? '';
          const scenario = runtime.scenario();
          const wait =
            scenario === 'SLOW'
              ? Math.max(500, runtime.delayMs)
              : runtime.delayMs;
          if (wait) await delay(wait);
          if (scenario === 'NETWORK_ERROR') return HttpResponse.error();
          if (scenario === 'SERVER_ERROR')
            throw new MockError(500, 'INTERNAL_ERROR', 'Explicit mock failure');
          if (scenario === 'NOT_FOUND' && id)
            throw new MockError(
              404,
              operation.id.includes('Customer')
                ? 'CUSTOMER_NOT_FOUND'
                : 'PLAN_NOT_FOUND',
              'Explicit missing resource',
            );
          if (
            scenario === 'DUPLICATE_EMAIL' &&
            ['createCustomer', 'updateCustomer'].includes(operation.id)
          )
            throw new MockError(
              409,
              'CUSTOMER_EMAIL_DUPLICATED',
              'Explicit duplicate',
              [{ field: 'email', message: 'Email already exists' }],
            );
          if (
            scenario === 'INVALID_TRANSITION' &&
            ['publishPlan', 'archivePlan'].includes(operation.id)
          )
            throw new MockError(
              409,
              'PLAN_INVALID_TRANSITION',
              'Explicit invalid transition',
            );
          if (scenario === 'INVALID_RESPONSE' && operation.method === 'GET')
            return HttpResponse.json({ priceMinor: '29.99', status: 'active' });
          // Request schemas above validate these operation-specific transport boundaries.
          let body: unknown,
            status = 200;
          switch (operation.id) {
            case 'listCustomers':
              body = runtime.customers.list(input.query);
              break;
            case 'getCustomer':
              body = runtime.customers.get(id);
              break;
            case 'createCustomer':
              body = runtime.customers.create(input.body as CustomerCreate);
              status = 201;
              break;
            case 'updateCustomer':
              body = runtime.customers.update(id, input.body as CustomerUpdate);
              break;
            case 'updateCustomerStatus':
              body = runtime.customers.status(
                id,
                (input.body as { status: Customer['status'] }).status,
              );
              break;
            case 'deleteCustomer':
              runtime.customers.remove(id);
              status = 204;
              break;
            case 'listPlans':
              body = runtime.plans.list(input.query);
              break;
            case 'getPlan':
              body = runtime.plans.get(id);
              break;
            case 'createPlan':
              body = runtime.plans.create(input.body as PlanCreate);
              status = 201;
              break;
            case 'updatePlan':
              body = runtime.plans.update(id, input.body as PlanUpdate);
              break;
            case 'publishPlan':
              body = runtime.plans.publish(id);
              break;
            case 'archivePlan':
              body = runtime.plans.archive(id);
              break;
            case 'deletePlan':
              runtime.plans.remove(id);
              status = 204;
              break;
            default:
              throw new Error('Missing operation implementation');
          }
          if (
            scenario === 'EMPTY' &&
            operation.id.startsWith('list') &&
            body &&
            typeof body === 'object'
          )
            body = { ...body, items: [], total: 0 };
          const response = new HttpResponse(
            status === 204 ? null : JSON.stringify(body),
            {
              status,
              headers: {
                ...(status === 204
                  ? {}
                  : { 'content-type': 'application/json' }),
                'x-request-id': requestId,
              },
            },
          );
          validatingResponse = true;
          await validateResponse(operation, response);
          return response;
        } catch (error) {
          if (error instanceof ContractViolation && !validatingResponse)
            return errorResponse(
              new MockError(
                400,
                'VALIDATION_ERROR',
                error.message,
                error.fields,
              ),
            );
          if (error instanceof MockError) return errorResponse(error);
          console.error('Mock internal failure', error);
          return errorResponse(
            new MockError(500, 'INTERNAL_ERROR', 'Mock service failed'),
          );
        }
      },
    ),
  );
}
export function rejectUnhandledApi(request: Request) {
  const url = new URL(request.url);
  if (/\/api\/v1(?:\/|$)/.test(url.pathname))
    throw new Error(
      `Undocumented API request: ${request.method} ${url.pathname}`,
    );
  if (request.mode === 'navigate') return;
  // Only static assets and explicitly controlled test servers are allowed outside the API boundary.
  if (
    /\.(?:js|ts|tsx|css|map|svg|png|ico|woff2?)(?:$|\?)/.test(url.pathname) ||
    /^\/(?:@|src\/|node_modules\/)/.test(url.pathname)
  )
    return;
  throw new Error(
    `Unmatched non-whitelisted request: ${request.method} ${url.href}`,
  );
}

export const onUnhandledFrame: Exclude<UnhandledFrameHandle, string> = ({
  frame,
}) => {
  const data = frame.data;
  if (
    frame.protocol === 'http' &&
    data &&
    typeof data === 'object' &&
    'request' in data &&
    data.request instanceof Request
  )
    return rejectUnhandledApi(data.request);
  throw new Error('Unmatched non-HTTP network frame');
};
