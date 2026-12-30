import * as Crypto from 'expo-crypto';
import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';

const SALT_KEY = 'pchecker.appLock.salt.v1';
const HASH_KEY = 'pchecker.appLock.hash.v1';
const PIN_PATTERN = /^\d{4,6}$/;

export function isValidAppLockPin(pin: string): boolean {
  return PIN_PATTERN.test(pin);
}

async function hashPin(salt: string, pin: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${pin}`,
  );
}

export async function isAppLockConfigured(): Promise<boolean> {
  const [salt, hash] = await Promise.all([
    SecureStore.getItemAsync(SALT_KEY),
    SecureStore.getItemAsync(HASH_KEY),
  ]);
  return Boolean(salt && hash);
}

export async function configureAppLock(pin: string): Promise<void> {
  if (!isValidAppLockPin(pin)) {
    throw new Error('PIN must contain 4 to 6 digits.');
  }
  const salt = Crypto.randomUUID();
  const hash = await hashPin(salt, pin);
  await SecureStore.setItemAsync(SALT_KEY, salt);
  await SecureStore.setItemAsync(HASH_KEY, hash);
}

export async function verifyAppLockPin(pin: string): Promise<boolean> {
  const [salt, hash] = await Promise.all([
    SecureStore.getItemAsync(SALT_KEY),
    SecureStore.getItemAsync(HASH_KEY),
  ]);
  if (!salt || !hash) {
    return false;
  }
  const candidate = await hashPin(salt, pin);
  return candidate === hash;
}

export async function clearAppLockCredentials(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(SALT_KEY),
    SecureStore.deleteItemAsync(HASH_KEY),
  ]);
}

export async function isBiometricAvailable(): Promise<boolean> {
  const [hasHardware, isEnrolled] = await Promise.all([
    LocalAuthentication.hasHardwareAsync(),
    LocalAuthentication.isEnrolledAsync(),
  ]);
  return hasHardware && isEnrolled;
}
