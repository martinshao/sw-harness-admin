import type { Customer, Plan } from '@/shared/api/types';
import type { MockStore } from '../store/storage';
export class Repository<T extends { id: string }> {
  private read: () => T[];
  private write: (items: T[]) => void;
  constructor(read: () => T[], write: (items: T[]) => void) {
    this.read = read;
    this.write = write;
  }
  all() {
    return this.read();
  }
  findById(id: string) {
    return this.read().find((item) => item.id === id);
  }
  insert(item: T) {
    this.write([...this.read(), item]);
    return item;
  }
  update(item: T) {
    this.write(this.read().map((old) => (old.id === item.id ? item : old)));
    return item;
  }
  remove(id: string) {
    this.write(this.read().filter((item) => item.id !== id));
  }
}
export function createRepositories(store: MockStore) {
  return {
    customers: new Repository<Customer>(
      () => store.read().customers,
      (customers) => store.write({ ...store.read(), customers }),
    ),
    plans: new Repository<Plan>(
      () => store.read().plans,
      (plans) => store.write({ ...store.read(), plans }),
    ),
  };
}
