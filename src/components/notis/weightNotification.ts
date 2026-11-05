import { dbPromise } from '@/db/database';
import * as Notifications from 'expo-notifications';
import type { SQLiteDatabase } from 'expo-sqlite';
import {
    ensurePermission,
    NOTIFICATION_CHANNEL_ID,
    serialize,
    setupNotifications,
    WEIGHT_REMINDER_PREFIX,
} from './notifications';

// ---------------------------------------------------------------------------
// Weight Reminder Usage
/* ---------------------------------------------------------------------------

  Turn on (e.g. from a settings toggle):
    const result = await enableWeightReminder();
    if (!result.ok) Alert.alert(result.message);

  Turn off:
    await disableWeightReminder();

  In handleConfirmWeight, after the weight is saved:
    await markWeightLoggedToday();

  On app launch / return to foreground (next to refreshNotifications()):
    await refreshWeightReminder();

  How it works:
    The native DAILY trigger can't skip a single day, so this schedules
    one-off notifications for the next WINDOW_DAYS mornings at 9am. Each one has
    an id like "weight-reminder-2025-06-01". Logging a weight records today's
    date and removes only today's notification; tomorrow's stays.

*/

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const REMINDER_HOUR = 9;
const REMINDER_MINUTE = 0;
const WINDOW_DAYS = 7; // upcoming mornings to keep scheduled 

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type WeightReminderResult =
  | { ok: true }
  | { ok: false; reason: 'permission_denied' | 'error'; message: string };

type ReminderState = {
  enabled: number; // 1 = on, 0 = off
  last_logged: string | null; // 'YYYY-MM-DD' of the last day a weight was logged
};

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

// Creates the state table (if not already made) and returns the db
async function getDb(): Promise<SQLiteDatabase> {
  const db = await dbPromise;
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS weight_reminder_state (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      enabled INTEGER NOT NULL DEFAULT 0,
      last_logged TEXT
    );

    INSERT OR IGNORE INTO weight_reminder_state (id, enabled, last_logged)
    VALUES (1, 0, NULL);
  `);
  return db;
}

function localDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

async function getState(db: SQLiteDatabase): Promise<ReminderState | null> {
  return db.getFirstAsync<ReminderState>(
    'SELECT enabled, last_logged FROM weight_reminder_state WHERE id = 1'
  );
}

// Makes the OS notifications match the database state
async function reconcileWeightReminder(db: SQLiteDatabase): Promise<void> {
  const state = await getState(db);

  // notification id -> when it should fire
  const desired = new Map<string, Date>();

  if (state?.enabled === 1) {
    const now = new Date();
    for (let i = 0; i <= WINDOW_DAYS; i++) {
      const when = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + i,
        REMINDER_HOUR,
        REMINDER_MINUTE,
        0,
        0
      );
      if (when.getTime() <= now.getTime() + 1000) continue; // already passed
      const day = localDateString(when);
      if (day === state.last_logged) continue; // already logged that day
      desired.set(`${WEIGHT_REMINDER_PREFIX}${day}`, when);
      if (desired.size >= WINDOW_DAYS) break;
    }
  }

  // Cancel weight reminders that should no longer exist
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of pending) {
    if (n.identifier.startsWith(WEIGHT_REMINDER_PREFIX) && !desired.has(n.identifier)) {
      await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
  }

  // Scheduling with an existing identifier replaces it, which also corrects
  // the time if the user changed timezone
  for (const [identifier, when] of desired) {
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title: 'Time to log your weight',
        body: 'Take a moment to log today\u2019s weight.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: when,
        channelId: NOTIFICATION_CHANNEL_ID,
      },
    });
  }
}

// ---------------------------------------------------------------------------
// Public Functions
// ---------------------------------------------------------------------------

// Turns the daily 9am reminder on
export async function enableWeightReminder(): Promise<WeightReminderResult> {
  try {
    await setupNotifications();
    if (!(await ensurePermission())) {
      return {
        ok: false,
        reason: 'permission_denied',
        message: 'Notification permission was not granted.',
      };
    }

    await serialize(async () => {
      const db = await getDb();
      await db.runAsync('UPDATE weight_reminder_state SET enabled = 1 WHERE id = 1');
      try {
        await reconcileWeightReminder(db);
      } catch (e) {
        // Roll back so the toggle doesn't claim "on" with nothing scheduled
        await db.runAsync('UPDATE weight_reminder_state SET enabled = 0 WHERE id = 1');
        await reconcileWeightReminder(db).catch(() => undefined);
        throw e;
      }
    });
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      reason: 'error',
      message: e instanceof Error ? e.message : 'Failed to enable weight reminder.',
    };
  }
}

// Turns the reminder off and cancels everything it scheduled
export async function disableWeightReminder(): Promise<void> {
  await serialize(async () => {
    const db = await getDb();
    await db.runAsync('UPDATE weight_reminder_state SET enabled = 0 WHERE id = 1');
    await reconcileWeightReminder(db);
  });
}

// If the user logs their weight, cancels today's notification
export async function markWeightLoggedToday(): Promise<void> {
  try {
    await serialize(async () => {
      const db = await getDb();
      await db.runAsync('UPDATE weight_reminder_state SET last_logged = ? WHERE id = 1', [
        localDateString(new Date()),
      ]);
      await reconcileWeightReminder(db);
    });
  } catch (e) {
    console.warn('Failed to update weight reminder:', e);
  }
}

// Call on app launch or when returning to the foreground
export async function refreshWeightReminder(): Promise<void> {
  try {
    await setupNotifications();
    await serialize(async () => {
      const db = await getDb();
      await reconcileWeightReminder(db);
    });
  } catch (e) {
    console.warn('Failed to refresh weight reminder:', e);
  }
}

export async function isWeightReminderEnabled(): Promise<boolean> {
  const db = await getDb();
  const state = await getState(db);
  return state?.enabled === 1;
}