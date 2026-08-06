import * as SecureStore from 'expo-secure-store';

import type { KeyValueStorage } from '@/core/storage/key-value-storage';

export const secureKeyValueStorage: KeyValueStorage = {
  get: SecureStore.getItemAsync,
  remove: SecureStore.deleteItemAsync,
  set: SecureStore.setItemAsync,
};
