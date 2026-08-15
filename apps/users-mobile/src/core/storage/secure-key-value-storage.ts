import * as SecureStore from 'expo-secure-store';

import type { KeyValueStorage } from '@/core/storage/key-value-storage';

const secureStoreOptions: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
  keychainService: 'party-hug.secure-storage',
};

export const secureKeyValueStorage: KeyValueStorage = {
  get: (key) => SecureStore.getItemAsync(key, secureStoreOptions),
  remove: (key) => SecureStore.deleteItemAsync(key, secureStoreOptions),
  set: (key, value) => SecureStore.setItemAsync(key, value, secureStoreOptions),
};
