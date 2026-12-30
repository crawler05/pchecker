jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));
jest.mock('expo-crypto', () => ({
  randomUUID: jest.fn(() => 'test-salt'),
  digestStringAsync: jest.fn(async (_algorithm: string, data: string) => `hashed:${data}`),
  CryptoDigestAlgorithm: { SHA256: 'SHA256' },
}));
jest.mock('expo-local-authentication', () => ({
  hasHardwareAsync: jest.fn(),
  isEnrolledAsync: jest.fn(),
}));

import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import {
  clearAppLockCredentials,
  configureAppLock,
  isAppLockConfigured,
  isBiometricAvailable,
  isValidAppLockPin,
  verifyAppLockPin,
} from './appLock';

describe('app lock security', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const values = new Map<string, string>();
    (
      SecureStore.getItemAsync as jest.MockedFunction<
        typeof SecureStore.getItemAsync
      >
    ).mockImplementation(async (key) => values.get(key) ?? null);
    (
      SecureStore.setItemAsync as jest.MockedFunction<
        typeof SecureStore.setItemAsync
      >
    ).mockImplementation(async (key, value) => {
      values.set(key, value);
    });
    (
      SecureStore.deleteItemAsync as jest.MockedFunction<
        typeof SecureStore.deleteItemAsync
      >
    ).mockImplementation(async (key) => {
      values.delete(key);
    });
    (
      Crypto.digestStringAsync as jest.MockedFunction<
        typeof Crypto.digestStringAsync
      >
    ).mockImplementation(async (_algorithm, data) => `hashed:${data}`);
    (
      LocalAuthentication.hasHardwareAsync as jest.MockedFunction<
        typeof LocalAuthentication.hasHardwareAsync
      >
    ).mockResolvedValue(true);
    (
      LocalAuthentication.isEnrolledAsync as jest.MockedFunction<
        typeof LocalAuthentication.isEnrolledAsync
      >
    ).mockResolvedValue(true);
  });

  it('validates 4 to 6 digit PINs', () => {
    expect(isValidAppLockPin('1234')).toBe(true);
    expect(isValidAppLockPin('123456')).toBe(true);
    expect(isValidAppLockPin('123')).toBe(false);
    expect(isValidAppLockPin('12345a')).toBe(false);
  });

  it('configures, verifies, and clears salted PIN credentials', async () => {
    expect(await isAppLockConfigured()).toBe(false);
    await configureAppLock('1234');

    expect(await isAppLockConfigured()).toBe(true);
    expect(await verifyAppLockPin('1234')).toBe(true);
    expect(await verifyAppLockPin('9999')).toBe(false);
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'pchecker.appLock.salt.v1',
      'test-salt',
    );
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      'pchecker.appLock.hash.v1',
      'hashed:test-salt:1234',
    );

    await clearAppLockCredentials();
    expect(await isAppLockConfigured()).toBe(false);
  });

  it('rejects invalid PIN configuration', async () => {
    await expect(configureAppLock('12')).rejects.toThrow('4 to 6 digits');
  });

  it('requires both biometric hardware and enrollment', async () => {
    (
      LocalAuthentication.isEnrolledAsync as jest.MockedFunction<
        typeof LocalAuthentication.isEnrolledAsync
      >
    ).mockResolvedValueOnce(false);
    expect(await isBiometricAvailable()).toBe(false);
    expect(await isBiometricAvailable()).toBe(true);
  });
});
