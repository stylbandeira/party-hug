const { beforeEach, describe, expect, it, jest } = require('@jest/globals');

const getItemAsync = jest.fn();
const setItemAsync = jest.fn();
const deleteItemAsync = jest.fn();

jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 3,
  deleteItemAsync,
  getItemAsync,
  setItemAsync,
}));

const { secureKeyValueStorage } = require('./secure-key-value-storage');

const expectedOptions = {
  keychainAccessible: 3,
  keychainService: 'party-hug.secure-storage',
};

describe('secure device storage', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses a device-only Keychain/Keystore service for every operation', async () => {
    getItemAsync.mockResolvedValue('stored-value');

    await expect(secureKeyValueStorage.get('session')).resolves.toBe('stored-value');
    await secureKeyValueStorage.set('session', 'new-value');
    await secureKeyValueStorage.remove('session');

    expect(getItemAsync).toHaveBeenCalledWith('session', expectedOptions);
    expect(setItemAsync).toHaveBeenCalledWith('session', 'new-value', expectedOptions);
    expect(deleteItemAsync).toHaveBeenCalledWith('session', expectedOptions);
  });
});
