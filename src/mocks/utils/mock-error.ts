import type { components } from '../../../contracts/generated/api';
export type ErrorCode = components['schemas']['ApiError']['code'];
export class MockError extends Error {
  readonly status: 400 | 404 | 409 | 500;
  readonly code: ErrorCode;
  readonly fieldErrors: { field: string; message: string }[];
  constructor(
    status: 400 | 404 | 409 | 500,
    code: ErrorCode,
    message: string,
    fieldErrors: { field: string; message: string }[] = [],
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}
