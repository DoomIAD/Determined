import { dbPromise } from '@/db/database';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const NOTIFICATION_CHANNEL_ID = 'reminders';

// Controls how notifications behave when the app is in the foreground.
// This must run at module level, not inside a component.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Android requires a channel before any notification can appear.
export async function setupNotifications() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(NOTIFICATION_CHANNEL_ID, {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#208AEF',
    });
  }
}

export type ScheduleResult =
  | { ok: true; id: string }
  | {
      ok: false;
      reason: 'invalid_input' | 'time_in_past' | 'permission_denied' | 'error';
      message: string;
    };

// Returns true if the app is allowed to show notifications.
async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;

  // If the user already denied and the OS won't prompt again, don't try.
  if (!current.canAskAgain) return false;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleNotification(
  time: Date,
  title: string,
  body: string
): Promise<ScheduleResult> {
  // 1. Validate input
  if (!(time instanceof Date) || Number.isNaN(time.getTime())) {
    return { ok: false, reason: 'invalid_input', message: 'Time is not a valid date.' };
  }
  if (!title.trim() || !body.trim()) {
    return { ok: false, reason: 'invalid_input', message: 'Title and body are required.' };
  }
  if (time.getTime() <= Date.now()) {
    return { ok: false, reason: 'time_in_past', message: 'Time must be in the future.' };
  }

  try {
    // 2. Make sure the Android channel exists (safe to call repeatedly),
    //    then check or request permission.
    await setupNotifications();
    const allowed = await ensurePermission();
    if (!allowed) {
      return {
        ok: false,
        reason: 'permission_denied',
        message: 'Notification permission was not granted.',
      };
    }

    // 3 and 4. Build the request and schedule it.
    const id = await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: time,
        channelId: NOTIFICATION_CHANNEL_ID,
      },
    });

    // 5. Record it so it can be listed and cancelled later.
    //    If saving fails, cancel the notification so the two stay in sync.
    try {
      const db = await ensureTable();
      await db.runAsync(
        'INSERT INTO scheduled_notifications (notification_id, title, body, fire_at) VALUES (?, ?, ?, ?)',
        id,
        title,
        body,
        time.getTime()
      );
    } catch (dbError) {
      await Notifications.cancelScheduledNotificationAsync(id);
      throw dbError;
    }

    // 6. Return the identifier.
    return { ok: true, id };
  } catch (e) {
    return {
      ok: false,
      reason: 'error',
      message: e instanceof Error ? e.message : 'Failed to schedule notification.',
    };
  }
}

// Creates the tracking table if it doesn't exist yet, and returns the database.
async function ensureTable() {
  const db = await dbPromise;
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS scheduled_notifications (
      notification_id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      fire_at INTEGER NOT NULL
    );
  `);
  return db;
}

// Cancel one notification by its identifier.
export async function cancelNotification(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id);
  const db = await ensureTable();
  await db.runAsync('DELETE FROM scheduled_notifications WHERE notification_id = ?', id);
}

// Cancel every pending notification.
export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const db = await ensureTable();
  await db.runAsync('DELETE FROM scheduled_notifications');
}

// What the OS actually has pending (useful for debugging).
export async function getScheduledNotifications() {
  return Notifications.getAllScheduledNotificationsAsync();
}

export type TrackedNotification = {
  notification_id: string;
  title: string;
  body: string;
  fire_at: number;
};

// What your database says is pending, soonest first.
export async function getTrackedNotifications(): Promise<TrackedNotification[]> {
  const db = await ensureTable();
  return db.getAllAsync<TrackedNotification>(
    'SELECT * FROM scheduled_notifications WHERE fire_at > ? ORDER BY fire_at ASC',
    Date.now()
  );
}

// Removes database rows for notifications that no longer exist in the OS
// (already fired, or cancelled outside this code).
export async function syncNotificationRecords(): Promise<void> {
  const db = await ensureTable();
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  const pendingIds = new Set(pending.map((n) => n.identifier));

  const rows = await db.getAllAsync<{ notification_id: string }>(
    'SELECT notification_id FROM scheduled_notifications'
  );
  for (const row of rows) {
    if (!pendingIds.has(row.notification_id)) {
      await db.runAsync(
        'DELETE FROM scheduled_notifications WHERE notification_id = ?',
        row.notification_id
      );
    }
  }
}