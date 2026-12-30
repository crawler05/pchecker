import { useEffect, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { ActivityIndicator, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { AppText, Button, Card, Screen, TextField } from '../components/ui';
import { useCycleStoreContext } from '../state/CycleStoreProvider';
import { useTheme } from '../theme/ThemeProvider';
import {
  clearAppLockCredentials,
  isAppLockConfigured,
  isBiometricAvailable,
  isValidAppLockPin,
  verifyAppLockPin,
} from './appLock';

type GateStatus = 'checking' | 'biometric' | 'pin' | 'unlocked';

export function AppLockGate({ children }: PropsWithChildren) {
  const { tokens } = useTheme();
  const { settings, updateSettings } = useCycleStoreContext();
  const [status, setStatus] = useState<GateStatus>(
    settings.appLockEnabled ? 'checking' : 'unlocked',
  );
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [lockConfigured, setLockConfigured] = useState<boolean | null>(null);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!settings.appLockEnabled) {
      setStatus('unlocked');
      setPin('');
      setError(null);
      return () => {
        cancelled = true;
      };
    }

    setStatus('checking');
    setPin('');
    setError(null);
    const prepare = async () => {
      try {
        const [configured, biometric] = await Promise.all([
          isAppLockConfigured(),
          isBiometricAvailable(),
        ]);
        if (cancelled) {
          return;
        }
        setLockConfigured(configured);
        setBiometricAvailable(biometric);
        setStatus(biometric ? 'biometric' : 'pin');
      } catch (prepareError) {
        if (!cancelled) {
          setLockConfigured(false);
          setStatus('pin');
          setError(
            prepareError instanceof Error
              ? prepareError.message
              : String(prepareError),
          );
        }
      }
    };
    void prepare();
    return () => {
      cancelled = true;
    };
  }, [settings.appLockEnabled]);

  useEffect(() => {
    if (status !== 'biometric') {
      return;
    }
    let cancelled = false;
    const authenticate = async () => {
      setIsProcessing(true);
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: 'Unlock Pchecker',
          cancelLabel: 'Use PIN',
          disableDeviceFallback: true,
        });
        if (cancelled) {
          return;
        }
        if (result.success) {
          setStatus('unlocked');
          setPin('');
          setError(null);
        } else {
          setStatus('pin');
          setError('Biometric unlock was not completed. Use your PIN.');
        }
      } catch (authenticationError) {
        if (!cancelled) {
          setStatus('pin');
          setError(
            authenticationError instanceof Error
              ? authenticationError.message
              : String(authenticationError),
          );
        }
      } finally {
        if (!cancelled) {
          setIsProcessing(false);
        }
      }
    };
    void authenticate();
    return () => {
      cancelled = true;
    };
  }, [status]);

  const unlockWithPin = async () => {
    if (!isValidAppLockPin(pin)) {
      setError('Enter your 4 to 6 digit PIN.');
      return;
    }
    setIsProcessing(true);
    setError(null);
    try {
      const valid = await verifyAppLockPin(pin);
      if (valid) {
        setStatus('unlocked');
        setPin('');
      } else {
        setError('Incorrect PIN.');
      }
    } catch (verificationError) {
      setError(
        verificationError instanceof Error
          ? verificationError.message
          : String(verificationError),
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const disableLock = async () => {
    setIsProcessing(true);
    try {
      await clearAppLockCredentials();
      await updateSettings({ ...settings, appLockEnabled: false });
      setStatus('unlocked');
    } catch (disableError) {
      setError(
        disableError instanceof Error ? disableError.message : String(disableError),
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (!settings.appLockEnabled || status === 'unlocked') {
    return children;
  }

  if (status === 'checking' || status === 'biometric') {
    return (
      <Screen
        scroll={false}
        contentContainerStyle={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={tokens.colors.primary} />
        <AppText variant="body" color="muted">
          {status === 'biometric' ? 'Confirm biometric unlock' : 'Checking app lock…'}
        </AppText>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <Card>
          <AppText variant="title">Unlock Pchecker</AppText>
          <AppText variant="body" color="muted" style={{ marginTop: tokens.spacing.sm }}>
            {biometricAvailable
              ? 'Use your PIN if biometric unlock is unavailable or cancelled.'
              : 'Biometric unlock is unavailable. Use your PIN to continue.'}
          </AppText>
          <TextField
            label="PIN"
            value={pin}
            onChangeText={setPin}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            style={{ marginTop: tokens.spacing.lg }}
          />
          {error ? (
            <AppText color="danger" style={{ marginTop: tokens.spacing.md }}>
              {error}
            </AppText>
          ) : null}
          <Button
            title={isProcessing ? 'Unlocking…' : 'Unlock'}
            onPress={() => void unlockWithPin()}
            disabled={isProcessing}
            style={{ marginTop: tokens.spacing.lg }}
          />
          {lockConfigured === false ? (
            <Button
              title="Disable app lock"
              variant="danger"
              onPress={() => void disableLock()}
              disabled={isProcessing}
              style={{ marginTop: tokens.spacing.md }}
            />
          ) : null}
        </Card>
      </View>
    </Screen>
  );
}
