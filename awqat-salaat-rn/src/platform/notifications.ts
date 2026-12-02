import {Platform} from 'react-native';
import {Prayer} from '../core/models/prayer-times';
import {useSettingsStore} from '../core/state/settings-store';

export interface NotificationPayload {
  id: string;
  title: string;
  body: string;
  prayer: Prayer;
  type: 'reminder' | 'entered';
}

/**
 * Cross-platform notification service.
 * Uses @notifee/react-native when available, falls back to platform APIs.
 */
class NotificationService {
  private initialized = false;

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      const notifee = require('@notifee/react-native').default;
      await notifee.requestPermission();

      if (Platform.OS === 'android') {
        await notifee.createChannel({
          id: 'prayer-times',
          name: 'Prayer Times',
          importance: 4,
          sound: 'default',
        });
        await notifee.createChannel({
          id: 'adhan',
          name: 'Adhan',
          importance: 5,
          sound: 'default',
        });
      }
      this.initialized = true;
    } catch {
      console.warn('Notification service unavailable');
    }
  }

  async showReminderNotification(prayer: Prayer, prayerName: string, minutesBefore: number): Promise<void> {
    const settings = useSettingsStore.getState();
    if (!settings.reminderNotificationToast) return;

    await this.initialize();

    try {
      const notifee = require('@notifee/react-native').default;
      await notifee.displayNotification({
        id: `reminder-${prayer}`,
        title: 'Awqat Salaat',
        body: `${prayerName} time is approaching (${minutesBefore} min)`,
        android: {channelId: 'prayer-times'},
        ios: {sound: 'default'},
      });
    } catch {
      // Notification library not available
    }
  }

  async showPrayerEnteredNotification(prayer: Prayer, prayerName: string): Promise<void> {
    const settings = useSettingsStore.getState();
    if (!settings.prayerTimeNotificationToast) return;

    await this.initialize();

    try {
      const notifee = require('@notifee/react-native').default;
      await notifee.displayNotification({
        id: `entered-${prayer}`,
        title: 'Awqat Salaat',
        body: `It is now time for ${prayerName}`,
        android: {channelId: 'adhan', importance: 5},
        ios: {sound: 'default'},
      });
    } catch {
      // Notification library not available
    }
  }

  async scheduleNotificationsForDay(
    times: {[key: string]: Date},
    prayerNames: Record<Prayer, string>,
  ): Promise<void> {
    const settings = useSettingsStore.getState();
    await this.initialize();

    try {
      const notifee = require('@notifee/react-native').default;
      const {TriggerType, TimestampTrigger} = require('@notifee/react-native');

      await notifee.cancelAllNotifications();

      const now = new Date();

      for (const [prayer, time] of Object.entries(times) as [Prayer, Date][]) {
        if (time <= now) continue;

        if (settings.prayerTimeNotificationToast) {
          const trigger: any = {
            type: TriggerType.TIMESTAMP,
            timestamp: time.getTime(),
          };
          await notifee.createTriggerNotification(
            {
              id: `entered-${prayer}`,
              title: 'Awqat Salaat',
              body: `It is now time for ${prayerNames[prayer]}`,
              android: {channelId: 'adhan'},
              ios: {sound: 'default'},
            },
            trigger,
          );
        }

        if (settings.reminderNotificationToast && settings.globalReminderOffsetMinutes > 0) {
          const reminderTime = new Date(time.getTime() - settings.globalReminderOffsetMinutes * 60000);
          if (reminderTime > now) {
            const trigger: any = {
              type: TriggerType.TIMESTAMP,
              timestamp: reminderTime.getTime(),
            };
            await notifee.createTriggerNotification(
              {
                id: `reminder-${prayer}`,
                title: 'Awqat Salaat',
                body: `${prayerNames[prayer]} time is approaching`,
                android: {channelId: 'prayer-times'},
                ios: {sound: 'default'},
              },
              trigger,
            );
          }
        }
      }
    } catch {
      // Notification library not available
    }
  }

  async cancelAll(): Promise<void> {
    try {
      const notifee = require('@notifee/react-native').default;
      await notifee.cancelAllNotifications();
    } catch {
      // ignore
    }
  }
}

export const notificationService = new NotificationService();
