import { validateSchema } from '@/shared/api/contract-validator';
import { createSeed, type MockData } from '../fixtures/seed';
export interface MockStore {
  read(): MockData;
  write(data: MockData): void;
  reset(): void;
}
export class MemoryStore implements MockStore {
  private data: MockData;
  constructor(data: MockData = createSeed()) {
    this.data = structuredClone(data);
  }
  read() {
    return structuredClone(this.data);
  }
  write(data: MockData) {
    this.data = structuredClone(data);
  }
  reset() {
    this.write(createSeed());
  }
}
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
export const storageKey = 'saas-hub:mock:v1';
function validData(value: unknown): value is MockData {
  if (
    !value ||
    typeof value !== 'object' ||
    !('customers' in value) ||
    !('plans' in value) ||
    !Array.isArray(value.customers) ||
    !Array.isArray(value.plans)
  )
    return false;
  try {
    for (const customer of value.customers)
      validateSchema('Customer', customer);
    for (const plan of value.plans) validateSchema('Plan', plan);
    return true;
  } catch {
    return false;
  }
}
export class LocalStorageStore extends MemoryStore {
  private storage: StorageLike;
  constructor(
    storage: StorageLike,
    notify: (message: string) => void = console.warn,
  ) {
    let data = createSeed();
    const saved = storage.getItem(storageKey);
    if (saved) {
      try {
        const envelope: unknown = JSON.parse(saved);
        if (
          !envelope ||
          typeof envelope !== 'object' ||
          !('version' in envelope) ||
          envelope.version !== 1 ||
          !('data' in envelope) ||
          !validData(envelope.data)
        )
          throw new Error('Invalid mock data version or schema');
        data = envelope.data;
      } catch {
        notify(
          'Mock storage is incompatible or corrupted; restored deterministic seed.',
        );
      }
    }
    super(data);
    this.storage = storage;
    this.write(data);
  }
  override write(data: MockData) {
    // Persist first: failed storage writes must not create phantom memory updates.
    this.storage.setItem(storageKey, JSON.stringify({ version: 1, data }));
    super.write(data);
  }
}
