import type { ValidateFunction } from 'ajv';
import * as compiled from './generated/validators.js';
import manifest from './generated/operations.json';

interface Parameter {
  name: string;
  in: string;
  required?: boolean;
  schema: Record<string, unknown>;
}
export interface Operation {
  path: string;
  method: string;
  id: string;
  parameters: Parameter[];
  body: string | null;
  responses: Record<string, string | null>;
}
export const operations: readonly Operation[] = manifest;
const validators: Readonly<Record<string, ValidateFunction>> = compiled;
export class ContractViolation extends Error {
  readonly fields: { field: string; message: string }[];
  constructor(
    operation: string,
    location: string,
    fields: { field: string; message: string }[],
  ) {
    super(
      `${operation} ${location}: ${fields.map((f) => `${f.field}: ${f.message}`).join('; ')}`,
    );
    this.name = 'ContractViolation';
    this.fields = fields;
  }
}
export function validateSchema(
  name: string,
  data: unknown,
  location = 'body',
  operation = name,
): void {
  const validator = validators[name];
  if (!validator)
    throw new ContractViolation(operation, location, [
      { field: '/', message: `Unknown schema ${name}` },
    ]);
  if (!validator(data))
    throw new ContractViolation(
      operation,
      location,
      (validator.errors ?? []).map((error) => ({
        field:
          error.instancePath || String(error.params.missingProperty ?? '/'),
        message: error.message ?? 'Invalid data',
      })),
    );
}
export function resolveOperation(
  method: string,
  input: string,
  basePath = '/api/v1',
) {
  const url = new URL(input, 'http://localhost');
  const resource = url.pathname.startsWith(basePath + '/')
    ? url.pathname.slice(basePath.length)
    : '';
  for (const op of operations) {
    if (op.method !== method.toUpperCase()) continue;
    const names = [...op.path.matchAll(/\{([^}]+)\}/g)].map(
      (match) => match[1] ?? '',
    );
    const match = new RegExp(
      '^' + op.path.replace(/\{[^}]+\}/g, '([^/]+)') + '$',
    ).exec(resource);
    if (match) {
      try {
        return {
          operation: op,
          path: Object.fromEntries(
            names.map((name, index) => [
              name,
              decodeURIComponent(match[index + 1] ?? ''),
            ]),
          ),
        };
      } catch {
        throw new ContractViolation(op.id, 'path', [
          { field: 'id', message: 'Malformed URI encoding' },
        ]);
      }
    }
  }
  throw new ContractViolation(method, url.pathname, [
    { field: '/', message: 'Undocumented operation' },
  ]);
}
export async function validateRequest(request: Request, basePath = '/api/v1') {
  const resolved = resolveOperation(request.method, request.url, basePath),
    op = resolved.operation;
  validateSchema(`${op.id}_path`, resolved.path, 'path', op.id);
  const query: Record<string, unknown> = {};
  for (const [name, value] of new URL(request.url).searchParams) {
    if (name in query)
      throw new ContractViolation(op.id, 'query', [
        { field: name, message: 'Repeated query parameter' },
      ]);
    const parameter = op.parameters.find(
      (p) => p.name === name && p.in === 'query',
    );
    query[name] =
      parameter?.schema.type === 'integer' && /^-?\d+$/.test(value)
        ? Number(value)
        : value;
  }
  validateSchema(`${op.id}_query`, query, 'query', op.id);
  const text = await request.clone().text();
  let body: unknown;
  if (op.body) {
    if (
      !/^application\/json(?:;|$)/i.test(
        request.headers.get('content-type') ?? '',
      )
    )
      throw new ContractViolation(op.id, 'content-type', [
        { field: '/', message: 'Expected application/json' },
      ]);
    try {
      body = JSON.parse(text) as unknown;
    } catch {
      throw new ContractViolation(op.id, 'body', [
        { field: '/', message: 'Invalid JSON body' },
      ]);
    }
    validateSchema(op.body, body, 'body', op.id);
  } else if (text)
    throw new ContractViolation(op.id, 'body', [
      { field: '/', message: 'Body is not allowed' },
    ]);
  return { ...resolved, query, body };
}
export async function validateResponse(
  operation: Operation,
  response: Response,
): Promise<unknown> {
  const key = String(response.status);
  if (!(key in operation.responses))
    throw new ContractViolation(operation.id, key, [
      { field: '/', message: 'Undocumented HTTP status' },
    ]);
  const schema = operation.responses[key];
  const text = await response.clone().text();
  if (!schema) {
    if (text)
      throw new ContractViolation(operation.id, key, [
        { field: '/', message: 'Expected empty response body' },
      ]);
    return undefined;
  }
  if (
    !/^application\/json(?:;|$)/i.test(
      response.headers.get('content-type') ?? '',
    )
  )
    throw new ContractViolation(operation.id, key, [
      { field: '/', message: 'Expected application/json' },
    ]);
  let body: unknown;
  try {
    body = JSON.parse(text) as unknown;
  } catch {
    throw new ContractViolation(operation.id, key, [
      { field: '/', message: 'Invalid JSON response' },
    ]);
  }
  validateSchema(schema, body, key, operation.id);
  return body;
}
