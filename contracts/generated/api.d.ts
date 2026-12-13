// Generated from contracts/openapi.yaml. Do not edit.
export interface paths {
  '/customers': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * listCustomers
     * @description MVP listCustomers operation. Business invariants are enforced by the service.
     */
    get: operations['listCustomers'];
    put?: never;
    /**
     * createCustomer
     * @description MVP createCustomer operation. Business invariants are enforced by the service.
     */
    post: operations['createCustomer'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/customers/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * getCustomer
     * @description MVP getCustomer operation. Business invariants are enforced by the service.
     */
    get: operations['getCustomer'];
    put?: never;
    post?: never;
    /**
     * deleteCustomer
     * @description MVP deleteCustomer operation. Business invariants are enforced by the service.
     */
    delete: operations['deleteCustomer'];
    options?: never;
    head?: never;
    /**
     * updateCustomer
     * @description MVP updateCustomer operation. Business invariants are enforced by the service.
     */
    patch: operations['updateCustomer'];
    trace?: never;
  };
  '/customers/{id}/status': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    post?: never;
    delete?: never;
    options?: never;
    head?: never;
    /**
     * updateCustomerStatus
     * @description MVP updateCustomerStatus operation. Business invariants are enforced by the service.
     */
    patch: operations['updateCustomerStatus'];
    trace?: never;
  };
  '/plans': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * listPlans
     * @description MVP listPlans operation. Business invariants are enforced by the service.
     */
    get: operations['listPlans'];
    put?: never;
    /**
     * createPlan
     * @description MVP createPlan operation. Business invariants are enforced by the service.
     */
    post: operations['createPlan'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/plans/{id}': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    /**
     * getPlan
     * @description MVP getPlan operation. Business invariants are enforced by the service.
     */
    get: operations['getPlan'];
    put?: never;
    post?: never;
    /**
     * deletePlan
     * @description MVP deletePlan operation. Business invariants are enforced by the service.
     */
    delete: operations['deletePlan'];
    options?: never;
    head?: never;
    /**
     * updatePlan
     * @description MVP updatePlan operation. Business invariants are enforced by the service.
     */
    patch: operations['updatePlan'];
    trace?: never;
  };
  '/plans/{id}/publish': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * publishPlan
     * @description MVP publishPlan operation. Business invariants are enforced by the service.
     */
    post: operations['publishPlan'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
  '/plans/{id}/archive': {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    get?: never;
    put?: never;
    /**
     * archivePlan
     * @description MVP archivePlan operation. Business invariants are enforced by the service.
     */
    post: operations['archivePlan'];
    delete?: never;
    options?: never;
    head?: never;
    patch?: never;
    trace?: never;
  };
}
export type webhooks = Record<string, never>;
export interface components {
  schemas: {
    /** @enum {string} */
    CustomerStatus: 'ACTIVE' | 'INACTIVE';
    /** @enum {string} */
    PlanStatus: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
    /** @enum {string} */
    BillingCycle: 'MONTHLY' | 'YEARLY';
    /**
     * @example {
     *       "id": "10000000-0000-4000-8000-000000000001",
     *       "name": "Example Labs",
     *       "contactName": "Alex",
     *       "email": "alex@example.test",
     *       "status": "ACTIVE",
     *       "createdAt": "2026-01-01T00:00:00.000Z",
     *       "updatedAt": "2026-01-01T00:00:00.000Z"
     *     }
     */
    Customer: {
      name: string;
      contactName: string;
      /** Format: email */
      email: string;
      phone?: string | null;
      remark?: string | null;
      status: components['schemas']['CustomerStatus'];
      /** Format: uuid */
      id: string;
      /** Format: date-time */
      createdAt: string;
      /** Format: date-time */
      updatedAt: string;
    };
    /**
     * @example {
     *       "id": "20000000-0000-4000-8000-000000000001",
     *       "name": "Starter",
     *       "priceMinor": 2999,
     *       "currency": "USD",
     *       "billingCycle": "MONTHLY",
     *       "features": [
     *         "Team workspace"
     *       ],
     *       "status": "DRAFT",
     *       "createdAt": "2026-01-01T00:00:00.000Z",
     *       "updatedAt": "2026-01-01T00:00:00.000Z"
     *     }
     */
    Plan: {
      name: string;
      description?: string | null;
      priceMinor: number;
      /** @constant */
      currency: 'USD';
      billingCycle: components['schemas']['BillingCycle'];
      features: string[];
      status: components['schemas']['PlanStatus'];
      /** Format: uuid */
      id: string;
      /** Format: date-time */
      createdAt: string;
      /** Format: date-time */
      updatedAt: string;
    };
    /**
     * @example {
     *       "name": "Example Labs",
     *       "contactName": "Alex",
     *       "email": "alex@example.test"
     *     }
     */
    CreateCustomerRequest: {
      name: string;
      contactName: string;
      email: string;
      phone?: string | null;
      remark?: string | null;
      status?: components['schemas']['CustomerStatus'];
    };
    /**
     * @example {
     *       "name": "Example Updated"
     *     }
     */
    UpdateCustomerRequest: {
      name?: string;
      contactName?: string;
      email?: string;
      phone?: string | null;
      remark?: string | null;
    };
    /**
     * @example {
     *       "status": "INACTIVE"
     *     }
     */
    UpdateCustomerStatusRequest: {
      status: components['schemas']['CustomerStatus'];
    };
    /**
     * @example {
     *       "name": "Starter",
     *       "priceMinor": 2999,
     *       "currency": "USD",
     *       "billingCycle": "MONTHLY"
     *     }
     */
    CreatePlanRequest: {
      name: string;
      description?: string | null;
      priceMinor: number;
      /** @constant */
      currency: 'USD';
      billingCycle: components['schemas']['BillingCycle'];
      features?: string[];
    };
    /**
     * @example {
     *       "priceMinor": 3999
     *     }
     */
    UpdatePlanRequest: {
      name?: string;
      description?: string | null;
      priceMinor?: number;
      /** @constant */
      currency?: 'USD';
      billingCycle?: components['schemas']['BillingCycle'];
      features?: string[];
    };
    /**
     * @example {
     *       "items": [
     *         {
     *           "id": "10000000-0000-4000-8000-000000000001",
     *           "name": "Example Labs",
     *           "contactName": "Alex",
     *           "email": "alex@example.test",
     *           "status": "ACTIVE",
     *           "createdAt": "2026-01-01T00:00:00.000Z",
     *           "updatedAt": "2026-01-01T00:00:00.000Z"
     *         }
     *       ],
     *       "total": 1,
     *       "page": 1,
     *       "pageSize": 20
     *     }
     */
    CustomerPage: {
      items: components['schemas']['Customer'][];
      total: number;
      page: number;
      pageSize: number;
    };
    /**
     * @example {
     *       "items": [
     *         {
     *           "id": "20000000-0000-4000-8000-000000000001",
     *           "name": "Starter",
     *           "priceMinor": 2999,
     *           "currency": "USD",
     *           "billingCycle": "MONTHLY",
     *           "features": [
     *             "Team workspace"
     *           ],
     *           "status": "DRAFT",
     *           "createdAt": "2026-01-01T00:00:00.000Z",
     *           "updatedAt": "2026-01-01T00:00:00.000Z"
     *         }
     *       ],
     *       "total": 1,
     *       "page": 1,
     *       "pageSize": 20
     *     }
     */
    PlanPage: {
      items: components['schemas']['Plan'][];
      total: number;
      page: number;
      pageSize: number;
    };
    /**
     * @example {
     *       "field": "email",
     *       "message": "Invalid value"
     *     }
     */
    FieldError: {
      field: string;
      message: string;
    };
    /**
     * @example {
     *       "code": "VALIDATION_ERROR",
     *       "message": "Invalid request",
     *       "fieldErrors": [
     *         {
     *           "field": "name",
     *           "message": "Required"
     *         }
     *       ]
     *     }
     */
    ApiError: {
      /** @enum {string} */
      code:
        | 'VALIDATION_ERROR'
        | 'CUSTOMER_NOT_FOUND'
        | 'PLAN_NOT_FOUND'
        | 'CUSTOMER_EMAIL_DUPLICATED'
        | 'PLAN_INVALID_TRANSITION'
        | 'PLAN_DELETE_FORBIDDEN'
        | 'PLAN_UPDATE_FORBIDDEN'
        | 'PLAN_BILLING_CYCLE_LOCKED'
        | 'INTERNAL_ERROR';
      message: string;
      fieldErrors?: components['schemas']['FieldError'][];
      requestId?: string;
    };
  };
  responses: never;
  parameters: never;
  requestBodies: never;
  headers: never;
  pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
  listCustomers: {
    parameters: {
      query?: {
        /** @description page query parameter */
        page?: number;
        /** @description pageSize query parameter */
        pageSize?: number;
        /** @description keyword query parameter */
        keyword?: string;
        /** @description status query parameter */
        status?: components['schemas']['CustomerStatus'];
        /** @description sortBy query parameter */
        sortBy?: 'createdAt';
        /** @description sortOrder query parameter */
        sortOrder?: 'asc' | 'desc';
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Successful operation */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['CustomerPage'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  createCustomer: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['CreateCustomerRequest'];
      };
    };
    responses: {
      /** @description Successful operation */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Customer'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Business conflict */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  getCustomer: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description Resource UUID */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Successful operation */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Customer'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Resource not found */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  deleteCustomer: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description Resource UUID */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description No content */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Resource not found */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  updateCustomer: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description Resource UUID */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['UpdateCustomerRequest'];
      };
    };
    responses: {
      /** @description Successful operation */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Customer'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Resource not found */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Business conflict */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  updateCustomerStatus: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description Resource UUID */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['UpdateCustomerStatusRequest'];
      };
    };
    responses: {
      /** @description Successful operation */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Customer'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Resource not found */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  listPlans: {
    parameters: {
      query?: {
        /** @description page query parameter */
        page?: number;
        /** @description pageSize query parameter */
        pageSize?: number;
        /** @description keyword query parameter */
        keyword?: string;
        /** @description status query parameter */
        status?: components['schemas']['PlanStatus'];
        /** @description sortBy query parameter */
        sortBy?: 'createdAt';
        /** @description sortOrder query parameter */
        sortOrder?: 'asc' | 'desc';
        /** @description billingCycle query parameter */
        billingCycle?: components['schemas']['BillingCycle'];
      };
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Successful operation */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['PlanPage'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  createPlan: {
    parameters: {
      query?: never;
      header?: never;
      path?: never;
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['CreatePlanRequest'];
      };
    };
    responses: {
      /** @description Successful operation */
      201: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Plan'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  getPlan: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description Resource UUID */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Successful operation */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Plan'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Resource not found */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  deletePlan: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description Resource UUID */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description No content */
      204: {
        headers: {
          [name: string]: unknown;
        };
        content?: never;
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Resource not found */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Business conflict */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  updatePlan: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description Resource UUID */
        id: string;
      };
      cookie?: never;
    };
    requestBody: {
      content: {
        'application/json': components['schemas']['UpdatePlanRequest'];
      };
    };
    responses: {
      /** @description Successful operation */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Plan'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Resource not found */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Business conflict */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  publishPlan: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description Resource UUID */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Successful operation */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Plan'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Resource not found */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Business conflict */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
  archivePlan: {
    parameters: {
      query?: never;
      header?: never;
      path: {
        /** @description Resource UUID */
        id: string;
      };
      cookie?: never;
    };
    requestBody?: never;
    responses: {
      /** @description Successful operation */
      200: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['Plan'];
        };
      };
      /** @description Invalid request */
      400: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Resource not found */
      404: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Business conflict */
      409: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
      /** @description Internal error */
      500: {
        headers: {
          [name: string]: unknown;
        };
        content: {
          'application/json': components['schemas']['ApiError'];
        };
      };
    };
  };
}
