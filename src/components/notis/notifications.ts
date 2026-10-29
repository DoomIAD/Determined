import { dbPromise } from '@/db/database';
import * as Notifications from 'expo-notifications';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

export const NOTIFICATION_CHANNEL_ID = 'reminders';

// ---------------------------------------------------------------------------
// Notification Usage
/* ---------------------------------------------------------------------------

onPress={async () => {
  const result = await scheduleNotification(
    new Date(<FIRST DATE>),
    '<TITLE>',
    '<DESCRIPTION>',
    { type: '<TYPE>' }
  );

  TYPE = daily | weekly | interval ({ type: 'interval', everyDays: 3 })

*/

// ---------------------------------------------------------------------------
// Setup (runs at startup)
// ---------------------------------------------------------------------------

// Controls how notifications behave when the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Asks android for permision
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

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Repeat =
  | { type: 'daily' }
  | { type: 'weekly' }
  | { type: 'interval'; everyDays: number };

export type ScheduleResult =
  | { ok: true; id: number } // id of the rule (use it to cancel, update, or pause)
  | {
      ok: false;
      reason: 'invalid_input' | 'permission_denied' | 'error';
      message: string;
    };

export type NotificationRule = {
  id: number;
  title: string;
  body: string;
  repeat_type: 'daily' | 'weekly' | 'interval';
  hour: number;
  minute: number;
  weekday: number | null; // 1-7, Sunday = 1
  interval_days: number | null;
  anchor_date: string | null; // 'YYYY-MM-DD', first day of the cycle (for interval)
  active: number; // 1 = active, 0 = paused
  created_at: number;
};

type MappingRow = {
  notification_id: string;
  rule_id: number;
  fire_at: number | null;
};

type RuleFields = Pick<
  NotificationRule,
  'title' | 'body' | 'repeat_type' | 'hour' | 'minute' | 'weekday' | 'interval_days' | 'anchor_date'
>;

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MAX_WINDOW = 10;
const MIN_WINDOW = 2;
const SLOT_BUDGET = 60;
const MS_PER_DAY = 86_400_000;

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

// Runs tasks one at a time
let queue: Promise<unknown> = Promise.resolve();
function serialize<T>(task: () => Promise<T>): Promise<T> {
  const result = queue.then(task);
  queue = result.catch(() => undefined);
  return result;
}

// Creates the tables (if not already made) and returns the db
async function getDb(): Promise<SQLiteDatabase> {
  const db = await dbPromise;
  await db.execAsync(`
    -- Replaced by the two tables below. Safe to delete this line later.
    DROP TABLE IF EXISTS scheduled_notifications;

    CREATE TABLE IF NOT EXISTS notification_rules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      repeat_type TEXT NOT NULL,
      hour INTEGER NOT NULL,
      minute INTEGER NOT NULL,
      weekday INTEGER,
      interval_days INTEGER,
      anchor_date TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rule_notifications (
      notification_id TEXT PRIMARY KEY NOT NULL,
      rule_id INTEGER NOT NULL,
      fire_at INTEGER
    );
  `);
  return db;
}

// Returns true if the app is allowed to show notifications
export const WEIGHT_REMINDER_PREFIX = 'weight-reminder-';
async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;

  // If the user already denied and the OS won't prompt again (lame)
  if (!current.canAskAgain) return false;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

function localDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Validates input and converts it to the fields stored
// Returns an error message string if the input is invalid
function buildFields(
  time: Date,
  title: string,
  body: string,
  repeat: Repeat
): RuleFields | string {
  if (!(time instanceof Date) || Number.isNaN(time.getTime())) {
    return 'Time is not a valid date.';
  }
  if (!title.trim() || !body.trim()) {
    return 'Title and body are required.';
  }
  if (
    repeat.type === 'interval' &&
    (!Number.isInteger(repeat.everyDays) || repeat.everyDays < 2 || repeat.everyDays > 365)
  ) {
    return 'Interval must be a whole number of days from 2 to 365 (use daily for every day).';
  }

  return {
    title,
    body,
    repeat_type: repeat.type,
    hour: time.getHours(),
    minute: time.getMinutes(),
    // Expo weekdays run 1-7 with Sunday = 1; JavaScript's getDay() runs 0-6
    weekday: repeat.type === 'weekly' ? time.getDay() + 1 : null,
    interval_days: repeat.type === 'interval' ? repeat.everyDays : null,
    anchor_date: repeat.type === 'interval' ? localDateString(time) : null,
  };
}

// The next `count` occurrences of an every-N-days rule, counted from its start date.
// Uses calendar-day arithmetic, so the time of day stays correct across DST changes.
function upcomingOccurrences(rule: NotificationRule, count: number): Date[] {
  const [y, m, d] = rule.anchor_date!.split('-').map(Number);
  const step = rule.interval_days!;
  const earliest = Date.now() + 1000; // never schedule something already due
  const anchorStart = new Date(y, m - 1, d).getTime();

  // Jump close to the present instead of looping from the start date
  let k = Math.max(0, Math.floor((earliest - anchorStart) / (step * MS_PER_DAY)) - 1);

  const result: Date[] = [];
  while (result.length < count) {
    const when = new Date(y, m - 1, d + k * step, rule.hour, rule.minute, 0, 0);
    if (when.getTime() > earliest) result.push(when);
    k += 1;
  }
  return result;
}

// How many upcoming occurrences to schedule per every-N-days rule
function windowSizeFor(activeRules: NotificationRule[]): number {
  const intervalRules = activeRules.filter((r) => r.repeat_type === 'interval').length;
  if (intervalRules === 0) return MAX_WINDOW;
  const nativeRules = activeRules.length - intervalRules; // daily + weekly use one slot each
  const perRule = Math.floor((SLOT_BUDGET - nativeRules) / intervalRules);
  return Math.max(MIN_WINDOW, Math.min(MAX_WINDOW, perRule));
}

async function loadRules(db: SQLiteDatabase): Promise<NotificationRule[]> {
  return db.getAllAsync<NotificationRule>('SELECT * FROM notification_rules ORDER BY id ASC');
}

// Wipes the notis
async function clearRuleNotifications(db: SQLiteDatabase, ruleId: number): Promise<void> {
  const rows = await db.getAllAsync<{ notification_id: string }>(
    'SELECT notification_id FROM rule_notifications WHERE rule_id = ?',
    ruleId
  );
  for (const row of rows) {
    await Notifications.cancelScheduledNotificationAsync(row.notification_id);
  }
  await db.runAsync('DELETE FROM rule_notifications WHERE rule_id = ?', ruleId);
}

// Creates the OS notification(s) for a rule and records them.
// If recording fails after scheduling, the stray notification is cleaned up
// by the next refreshNotifications() call.
async function scheduleRule(
  db: SQLiteDatabase,
  rule: NotificationRule,
  window: number
): Promise<void> {
  const content = { title: rule.title, body: rule.body };
  const types = Notifications.SchedulableTriggerInputTypes;

  const record = async (id: string, fireAt: number | null) => {
    await db.runAsync(
      'INSERT INTO rule_notifications (notification_id, rule_id, fire_at) VALUES (?, ?, ?)',
      id,
      rule.id,
      fireAt
    );
  };

  if (rule.repeat_type === 'daily') {
    const id = await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: types.DAILY,
        hour: rule.hour,
        minute: rule.minute,
        channelId: NOTIFICATION_CHANNEL_ID,
      },
    });
    await record(id, null);
    return;
  }

  if (rule.repeat_type === 'weekly') {
    const id = await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: types.WEEKLY,
        weekday: rule.weekday!,
        hour: rule.hour,
        minute: rule.minute,
        channelId: NOTIFICATION_CHANNEL_ID,
      },
    });
    await record(id, null);
    return;
  }

  // Every N days: a rolling window of one-off notifications.
  for (const when of upcomingOccurrences(rule, window)) {
    const id = await Notifications.scheduleNotificationAsync({
      content,
      trigger: {
        type: types.DATE,
        date: when,
        channelId: NOTIFICATION_CHANNEL_ID,
      },
    });
    await record(id, when.getTime());
  }
}

// Brings the OS and the database into agreement:
//  1. forgets mappings for notifications the OS no longer has (already fired)
//  2. cancels OS notifications that no active rule owns
//  3. schedules anything an active rule is missing, and rebuilds every-N-days
//     windows whenever their dates are out of date (top-up, DST, timezone change)
async function reconcile(db: SQLiteDatabase): Promise<void> {
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  const pendingIds = new Set(pending.map((n) => n.identifier));

  const rules = await loadRules(db);
  const activeRules = rules.filter((r) => r.active === 1);
  const activeIds = new Set(activeRules.map((r) => r.id));

  // Steps 1 and 2
  const mappings = await db.getAllAsync<MappingRow>('SELECT * FROM rule_notifications');
  const keep = new Set<string>();
  for (const m of mappings) {
    if (pendingIds.has(m.notification_id) && activeIds.has(m.rule_id)) {
      keep.add(m.notification_id);
    } else {
      await db.runAsync(
        'DELETE FROM rule_notifications WHERE notification_id = ?',
        m.notification_id
      );
    }
  }
  for (const n of pending) {
    if (n.identifier.startsWith(WEIGHT_REMINDER_PREFIX)) continue;
    if (!keep.has(n.identifier)) {
      await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
  }

  // Step 3
  const window = windowSizeFor(activeRules);
  for (const rule of activeRules) {
    const existing = await db.getAllAsync<{ notification_id: string; fire_at: number | null }>(
      'SELECT notification_id, fire_at FROM rule_notifications WHERE rule_id = ? ORDER BY fire_at ASC',
      rule.id
    );

    if (rule.repeat_type === 'interval') {
      const desired = upcomingOccurrences(rule, window).map((d) => d.getTime());
      const upToDate =
        existing.length === desired.length && existing.every((e, i) => e.fire_at === desired[i]);
      if (upToDate) continue;
    } else if (existing.length === 1) {
      continue; // daily/weekly rules need exactly one OS notification
    }

    await clearRuleNotifications(db, rule.id);
    await scheduleRule(db, rule, window);
  }
}

// ---------------------------------------------------------------------------
// Public Function
// ---------------------------------------------------------------------------

export async function scheduleNotification(
  time: Date,
  title: string,
  body: string,
  repeat: Repeat
): Promise<ScheduleResult> {
  const fields = buildFields(time, title, body, repeat);
  if (typeof fields === 'string') {
    return { ok: false, reason: 'invalid_input', message: fields };
  }

  try {
    await setupNotifications();
    if (!(await ensurePermission())) {
      return {
        ok: false,
        reason: 'permission_denied',
        message: 'Notification permission was not granted.',
      };
    }

    const id = await serialize(async () => {
      const db = await getDb();
      const result = await db.runAsync(
        `INSERT INTO notification_rules
           (title, body, repeat_type, hour, minute, weekday, interval_days, anchor_date, active, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        fields.title,
        fields.body,
        fields.repeat_type,
        fields.hour,
        fields.minute,
        fields.weekday,
        fields.interval_days,
        fields.anchor_date,
        Date.now()
      );
      const ruleId = result.lastInsertRowId;

      try {
        await reconcile(db); // schedules the new rule (it has no notifications yet)
      } catch (e) {
        // Roll back so the database and the OS stay consistent.
        await clearRuleNotifications(db, ruleId);
        await db.runAsync('DELETE FROM notification_rules WHERE id = ?', ruleId);
        throw e;
      }
      return ruleId;
    });

    return { ok: true, id };
  } catch (e) {
    return {
      ok: false,
      reason: 'error',
      message: e instanceof Error ? e.message : 'Failed to schedule notification.',
    };
  }
}

// Changes an existing rule (cancels its notifications and schedules new ones).
export async function updateNotification(
  ruleId: number,
  time: Date,
  title: string,
  body: string,
  repeat: Repeat
): Promise<ScheduleResult> {
  const fields = buildFields(time, title, body, repeat);
  if (typeof fields === 'string') {
    return { ok: false, reason: 'invalid_input', message: fields };
  }

  try {
    await setupNotifications();
    if (!(await ensurePermission())) {
      return {
        ok: false,
        reason: 'permission_denied',
        message: 'Notification permission was not granted.',
      };
    }

    const found = await serialize(async () => {
      const db = await getDb();
      const existing = await db.getFirstAsync<{ id: number }>(
        'SELECT id FROM notification_rules WHERE id = ?',
        ruleId
      );
      if (!existing) return false;

      await db.runAsync(
        `UPDATE notification_rules
            SET title = ?, body = ?, repeat_type = ?, hour = ?, minute = ?,
                weekday = ?, interval_days = ?, anchor_date = ?
          WHERE id = ?`,
        fields.title,
        fields.body,
        fields.repeat_type,
        fields.hour,
        fields.minute,
        fields.weekday,
        fields.interval_days,
        fields.anchor_date,
        ruleId
      );
      await clearRuleNotifications(db, ruleId);
      await reconcile(db);
      return true;
    });

    if (!found) {
      return { ok: false, reason: 'invalid_input', message: 'Reminder not found.' };
    }
    return { ok: true, id: ruleId };
  } catch (e) {
    return {
      ok: false,
      reason: 'error',
      message: e instanceof Error ? e.message : 'Failed to update notification.',
    };
  }
}

// Pause or resume a reminder without deleting it.
export async function setNotificationActive(ruleId: number, active: boolean): Promise<void> {
  await serialize(async () => {
    const db = await getDb();
    await db.runAsync(
      'UPDATE notification_rules SET active = ? WHERE id = ?',
      active ? 1 : 0,
      ruleId
    );
    await reconcile(db); // cancels a paused rule's notifications, or schedules a resumed one's
  });
}

// Deletes a reminder and cancels everything it scheduled.
export async function cancelNotification(ruleId: number): Promise<void> {
  await serialize(async () => {
    const db = await getDb();
    await clearRuleNotifications(db, ruleId);
    await db.runAsync('DELETE FROM notification_rules WHERE id = ?', ruleId);
  });
}

// Deletes every reminder and cancels every pending notification.
export async function cancelAllNotifications(): Promise<void> {
  await serialize(async () => {
    const db = await getDb();
    await Notifications.cancelAllScheduledNotificationsAsync();
    await db.runAsync('DELETE FROM rule_notifications');
    await db.runAsync('DELETE FROM notification_rules');
  });
}

// All reminders, for your UI.
export async function getNotificationRules(): Promise<NotificationRule[]> {
  const db = await getDb();
  return loadRules(db);
}

// What the OS actually has pending (useful for debugging).
export async function getScheduledNotifications() {
  return Notifications.getAllScheduledNotificationsAsync();
}

// Call on app launch and whenever the app returns to the foreground.
// Cleans up fired notifications, restores anything missing, and tops up
// every-N-days windows.
export async function refreshNotifications(): Promise<void> {
  await setupNotifications();
  await serialize(async () => {
    const db = await getDb();
    await reconcile(db);
  });
}