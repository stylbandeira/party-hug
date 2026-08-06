import type { KeyValueStorage } from '@/core/storage/key-value-storage';

export const secureKeyValueStorage: KeyValueStorage = {
  async get(key) {
    return globalThis.localStorage?.getItem(key) ?? null;
  },
  async remove(key) {
    globalThis.localStorage?.removeItem(key);
  },
  async set(key, value) {
    globalThis.localStorage?.setItem(key, value);
  },
};
