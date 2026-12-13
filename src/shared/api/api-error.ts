export type ApiErrorKind =
  'network' | 'timeout' | 'http' | 'contract' | 'cancelled';
export interface FieldError {
  field: string;
  message: string;
}
export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly code: string;
  readonly status: number | undefined;
  readonly fieldErrors: FieldError[];
  readonly requestId: string | undefined;
  constructor(
    kind: ApiErrorKind,
    code: string,
    message: string,
    options: {
      status?: number;
      fieldErrors?: FieldError[];
      requestId?: string;
      cause?: unknown;
    } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = 'ApiError';
    this.kind = kind;
    this.code = code;
    this.status = options.status;
    this.fieldErrors = options.fieldErrors ?? [];
    this.requestId = options.requestId;
  }
}
