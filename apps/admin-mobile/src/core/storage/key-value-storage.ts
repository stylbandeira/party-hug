export interface KeyValueStorage {
  get(key: string): Promise<string | null>;
  remove(key: string): Promise<void>;
  set(key: string, value: string): Promise<void>;
}
