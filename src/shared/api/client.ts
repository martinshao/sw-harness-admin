import createClient from 'openapi-fetch';
import type { paths, components } from '../../../contracts/generated/api';
import { ApiError } from './api-error';
import {
  ContractViolation,
  validateRequest,
  validateResponse,
} from './contract-validator';

export interface ApiClientOptions {
  baseUrl: string;
  timeoutMs?: number;
  fetch?: (request: Request) => Promise<Response>;
}
export function createApiClient(options: ApiClientOptions) {
  const origin =
    typeof window === 'undefined' ? 'http://localhost' : window.location.origin;
  const baseUrl = new URL(options.baseUrl, origin).href.replace(/\/$/, '');
  const basePath = new URL(baseUrl).pathname;
  const transport =
    options.fetch ?? ((request: Request) => globalThis.fetch(request));
  const timeoutMs = options.timeoutMs ?? 10000;
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0)
    throw new Error('timeoutMs must be a positive integer');
  const guardedFetch = async (request: Request) => {
    const timeout = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelListener: (() => void) | undefined;
    try {
      const { operation } = await validateRequest(request, basePath);
      if (request.signal.aborted)
        throw new ApiError(
          'cancelled',
          'REQUEST_CANCELLED',
          'Request cancelled',
        );
      const signal = AbortSignal.any([request.signal, timeout.signal]);
      const deadline = new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => {
          timeout.abort();
          reject(
            new ApiError('timeout', 'REQUEST_TIMEOUT', 'Request timed out'),
          );
        }, timeoutMs);
      });
      const cancelled = new Promise<never>((_resolve, reject) => {
        cancelListener = () =>
          reject(
            new ApiError('cancelled', 'REQUEST_CANCELLED', 'Request cancelled'),
          );
        request.signal.addEventListener('abort', cancelListener, {
          once: true,
        });
        if (request.signal.aborted) cancelListener();
      });
      const transaction = async () => {
        const response = await transport(new Request(request, { signal }));
        const payload = await validateResponse(operation, response);
        return { response, payload };
      };
      const { response, payload } = await Promise.race([
        transaction(),
        deadline,
        cancelled,
      ]);
      if (!response.ok) {
        // Runtime schema validation above justifies this transport DTO boundary.
        const error = payload as components['schemas']['ApiError'];
        const requestId =
          response.headers.get('x-request-id') ?? error.requestId;
        throw new ApiError('http', error.code, error.message, {
          status: response.status,
          fieldErrors: error.fieldErrors ?? [],
          ...(requestId ? { requestId } : {}),
        });
      }
      return response;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      if (request.signal.aborted)
        throw new ApiError(
          'cancelled',
          'REQUEST_CANCELLED',
          'Request cancelled',
          { cause: error },
        );
      if (timeout.signal.aborted)
        throw new ApiError('timeout', 'REQUEST_TIMEOUT', 'Request timed out', {
          cause: error,
        });
      if (error instanceof ContractViolation)
        throw new ApiError('contract', 'CONTRACT_ERROR', error.message, {
          cause: error,
          fieldErrors: error.fields,
        });
      throw new ApiError('network', 'NETWORK_ERROR', 'Network request failed', {
        cause: error,
      });
    } finally {
      if (timer) clearTimeout(timer);
      if (cancelListener)
        request.signal.removeEventListener('abort', cancelListener);
    }
  };
  return createClient<paths>({ baseUrl, fetch: guardedFetch });
}
export function requireData<T>(result: { data?: T; response: Response }): T {
  if (result.data === undefined)
    throw new ApiError('contract', 'MISSING_DATA', 'Expected response data');
  return result.data;
}
