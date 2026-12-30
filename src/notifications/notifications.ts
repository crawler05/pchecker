import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
  addCalendarDays,
  getLocalCalendarDate,
  parseCalendarDate,
} from '../domain/dateUtils';
import type { CalendarDate, CyclePrediction } from '../domain/types';
import type { NotificationSettings } from '../domain/types';
import { validateNotificationSettings } from '../storage/storage';

const NOTIFICATION_SCHEDULE_IDS_KEY = 'pchecker.notificationScheduleIds.v1';
const NOTIFICATION_CHANNEL_ID = 'cycle-reminders';
const REMINDER_HOUR = 9;
const NOTIFICATION_DISCLAIMER =
  'Estimate only; not medical advice or contraception.';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

let operationQueue: Promise<void> = Promise.resolve();

function enqueueOperation<T>(operation: () => Promise<T>): Promise<T> {
  const result = operationQueue.then(operation, operation);
  operationQueue = result.then(
    () => undefined,
    () => undefined,
  );
  return result;
}

function calendarDateAtLocalTime(value: CalendarDate): Date {
  const { year, month, day } = parseCalendarDate(value);
  return new Date(year, month - 1, day, REMINDER_HOUR, 0, 0, 0);
}

function nextReminderTime(): Date {
  const now = new Date();
  const today = getLocalCalendarDate(now);
  const todayAtReminderTime = calendarDateAtLocalTime(today);
  if (todayAtReminderTime.getTime() > now.getTime()) {
    return todayAtReminderTime;
  }
  return calendarDateAtLocalTime(addCalendarDays(today, 1));
}

async function readScheduledIds(): Promise<string[] | null> {
  const raw = await AsyncStorage.getItem(NOTIFICATION_SCHEDULE_IDS_KEY);
  if (raw === null) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      !Array.isArray(parsed) ||
      !parsed.every((item) => typeof item === 'string')
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function writeScheduledIds(ids: string[]): Promise<void> {
  if (ids.length === 0) {
    await AsyncStorage.removeItem(NOTIFICATION_SCHEDULE_IDS_KEY);
    return;
  }
  await AsyncStorage.setItem(NOTIFICATION_SCHEDULE_IDS_KEY, JSON.stringify(ids));
}

async function cancelTrackedNotifications(): Promise<void> {
  const ids = await readScheduledIds();
  if (ids === null) {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } else {
    await Promise.allSettled(
      ids.map((id) => Notifications.cancelScheduledNotificationAsync(id)),
    );
  }
  await writeScheduledIds([]);
}

async function ensureNotificationPermissions(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export function cancelAllCycleNotifications(): Promise<void> {
  return enqueueOperation(async () => {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await AsyncStorage.removeItem(NOTIFICATION_SCHEDULE_IDS_KEY);
  });
}

async function syncCycleNotificationsUnlocked(
  prediction: CyclePrediction,
  settings: NotificationSettings,
): Promise<number> {
  await cancelTrackedNotifications();

  if (
    !settings.upcomingPeriodEnabled &&
    !settings.fertileWindowEnabled &&
    !settings.lateCheckInEnabled
  ) {
    return 0;
  }

  if (!(await ensureNotificationPermissions())) {
    return 0;
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
      name: 'Cycle reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const scheduledIds: string[] = [];

  const schedule = async (
    date: Date,
    title: string,
    body: string,
  ): Promise<void> => {
    if (date.getTime() <= Date.now()) {
      return;
    }
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: false,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        ...(Platform.OS === 'android'
          ? { channelId: NOTIFICATION_CHANNEL_ID }
          : {}),
      },
    });
    scheduledIds.push(id);
  };

  try {
    if (
      settings.upcomingPeriodEnabled &&
      prediction.predictedNextPeriodStart !== null
    ) {
      const reminderDate = addCalendarDays(
        prediction.predictedNextPeriodStart,
        -settings.upcomingPeriodDaysBefore,
      );
      await schedule(
        calendarDateAtLocalTime(reminderDate),
        'Period reminder',
        `Estimated period start: ${prediction.predictedNextPeriodStart}. ${NOTIFICATION_DISCLAIMER}`,
      );
    }

    if (
      settings.fertileWindowEnabled &&
      prediction.fertileWindow !== null
    ) {
      await schedule(
        calendarDateAtLocalTime(prediction.fertileWindow.start),
        'Fertile window estimate',
        `Estimated fertile window start: ${prediction.fertileWindow.start}. ${NOTIFICATION_DISCLAIMER}`,
      );
    }

    if (
      settings.lateCheckInEnabled &&
      prediction.predictedNextPeriodStart !== null
    ) {
      if (prediction.isLate) {
        await schedule(
          nextReminderTime(),
          'Cycle check-in',
          `Your period is estimated to be ${prediction.daysLate} day(s) late. Log it if it has started. ${NOTIFICATION_DISCLAIMER}`,
        );
      } else {
        const checkInDate = addCalendarDays(
          prediction.predictedNextPeriodStart,
          1,
        );
        await schedule(
          calendarDateAtLocalTime(checkInDate),
          'Cycle check-in',
          `If your period has not started, log it and check your cycle status. ${NOTIFICATION_DISCLAIMER}`,
        );
      }
    }

    await writeScheduledIds(scheduledIds);
    return scheduledIds.length;
  } catch (error) {
    await Promise.allSettled(
      scheduledIds.map((id) =>
        Notifications.cancelScheduledNotificationAsync(id),
      ),
    );
    await writeScheduledIds([]);
    throw error;
  }
}

export function syncCycleNotifications(
  prediction: CyclePrediction,
  settings: NotificationSettings,
): Promise<number> {
  const validated = validateNotificationSettings(settings);
  return enqueueOperation(() =>
    syncCycleNotificationsUnlocked(prediction, validated),
  );
}
