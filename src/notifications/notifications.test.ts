jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual(
    '@react-native-async-storage/async-storage/jest/async-storage-mock',
  ),
);
jest.mock('expo-sqlite', () => jest.requireActual('../test/expoSqliteMock'));
jest.mock('react-native', () => ({
  Platform: { OS: 'android' },
}));
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  setNotificationChannelAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(async () => undefined),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  SchedulableTriggerInputTypes: { DATE: 'date' },
  AndroidImportance: { DEFAULT: 'default' },
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { addCalendarDays, getLocalCalendarDate } from '../domain/dateUtils';
import type { CyclePrediction, NotificationSettings } from '../domain/types';
import {
  cancelAllCycleNotifications,
  syncCycleNotifications,
} from './notifications';

const SCHEDULE_IDS_KEY = 'pchecker.notificationScheduleIds.v1';

function makePrediction(): CyclePrediction {
  const today = getLocalCalendarDate();
  const fertileStart = addCalendarDays(today, 10);
  return {
    predictedNextPeriodStart: addCalendarDays(today, 30),
    predictedCycleLength: 28,
    predictedPeriodLength: 5,
    ovulationDate: addCalendarDays(today, 16),
    fertileWindow: {
      start: fertileStart,
      end: addCalendarDays(fertileStart, 6),
    },
    currentCycleDay: 10,
    phase: 'follicular',
    isLate: false,
    daysLate: 0,
  };
}

function makeSettings(): NotificationSettings {
  return {
    upcomingPeriodEnabled: true,
    upcomingPeriodDaysBefore: 2,
    fertileWindowEnabled: true,
    lateCheckInEnabled: true,
  };
}

describe('cycle notifications', () => {
  beforeEach(async () => {
    await cancelAllCycleNotifications();
    await AsyncStorage.clear();
    jest.clearAllMocks();
    let id = 0;
    (
      Notifications.scheduleNotificationAsync as jest.MockedFunction<
        typeof Notifications.scheduleNotificationAsync
      >
    ).mockImplementation(async () => `notification-${++id}`);
  });

  it('schedules enabled reminders and persists their identifiers', async () => {
    const count = await syncCycleNotifications(makePrediction(), makeSettings());

    expect(count).toBe(3);
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(3);
    expect(Notifications.setNotificationChannelAsync).toHaveBeenCalledTimes(1);
    const rawIds = await AsyncStorage.getItem(SCHEDULE_IDS_KEY);
    expect(rawIds).not.toBeNull();
    expect(JSON.parse(rawIds ?? '[]')).toHaveLength(3);
  });

  it('cancels tracked reminders before rescheduling', async () => {
    const prediction = makePrediction();
    const settings = makeSettings();
    await syncCycleNotifications(prediction, settings);
    const firstIds = JSON.parse(
      (await AsyncStorage.getItem(SCHEDULE_IDS_KEY)) ?? '[]',
    );

    await syncCycleNotifications(
      {
        ...prediction,
        predictedNextPeriodStart: addCalendarDays(
          prediction.predictedNextPeriodStart ?? getLocalCalendarDate(),
          1,
        ),
      },
      { ...settings, upcomingPeriodDaysBefore: 5 },
    );

    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(3);
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(6);
    const secondIds = JSON.parse(
      (await AsyncStorage.getItem(SCHEDULE_IDS_KEY)) ?? '[]',
    );
    expect(secondIds).toHaveLength(3);
    expect(secondIds).not.toEqual(firstIds);
  });

  it('cancels existing reminders when all reminder types are disabled', async () => {
    const prediction = makePrediction();
    await syncCycleNotifications(prediction, makeSettings());

    const count = await syncCycleNotifications(prediction, {
      upcomingPeriodEnabled: false,
      upcomingPeriodDaysBefore: 2,
      fertileWindowEnabled: false,
      lateCheckInEnabled: false,
    });

    expect(count).toBe(0);
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledTimes(3);
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(3);
    expect(await AsyncStorage.getItem(SCHEDULE_IDS_KEY)).toBeNull();
  });

  it('schedules nothing when notification permission is denied', async () => {
    (
      Notifications.getPermissionsAsync as jest.MockedFunction<
        typeof Notifications.getPermissionsAsync
      >
    ).mockResolvedValueOnce({ granted: false } as never);
    (
      Notifications.requestPermissionsAsync as jest.MockedFunction<
        typeof Notifications.requestPermissionsAsync
      >
    ).mockResolvedValueOnce({ granted: false } as never);

    const count = await syncCycleNotifications(
      makePrediction(),
      makeSettings(),
    );

    expect(count).toBe(0);
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });
});
