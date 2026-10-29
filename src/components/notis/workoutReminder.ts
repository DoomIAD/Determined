import { dbPromise } from '@/db/database';
import { getActiveSchedule, getWorkoutsForSchedule } from '@/db/workouts_main';
import type { SQLiteDatabase } from 'expo-sqlite';
import { cancelNotification, getNotificationRules, scheduleNotification } from './notifications';

// ---------------------------------------------------------------------------
// Workout Reminder Usage
/* ---------------------------------------------------------------------------

  Call syncWorkoutReminders() whenever the active schedule or its workouts
  might have changed, and on app launch:

    - after activating / deactivating / switching a schedule
    - after creating, editing, or deleting a workout (including deleteWorkout)
    - on app launch, next to refreshNotifications()

    const result = await syncWorkoutReminders();
    if (!result.ok) Alert.alert(result.message);

  It compares the active schedule's workouts against the reminders already
  scheduled, and only adds, changes, or removes what is different. Each workout
  gets one weekly reminder (a normal rule from notifications.ts) on its
  day_of_week at its start_time.

  clearWorkoutReminders() removes them all (e.g. a "workout reminders" toggle).

*/

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

// 0 = notify exactly at the workout's start time; 10 = ten minutes before
const REMINDER_LEAD_MINUTES = 0;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SyncResult =
  | { ok: true; count: number } // count = reminders now in place
  | { ok: false; reason: 'invalid_input' | 'permission_denied' | 'error'; message: string };

type Workout = Awaited<ReturnType<typeof getWorkoutsForSchedule>>[number];

type Mapping = {
  workout_id: number;
  rule_id: number;
  signature: string;
};

type DesiredReminder = {
  signature: string; // changes whenever anything about the reminder changes
  time: Date; // only its weekday / hour / minute matter (the rule repeats weekly)
  title: string;
  body: string;
};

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

// Creates the mapping table (if not already made) and returns the db
async function getDb(): Promise<SQLiteDatabase> {
  const db = await dbPromise;
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS workout_reminders (
      workout_id INTEGER PRIMARY KEY NOT NULL,
      rule_id INTEGER NOT NULL,
      signature TEXT NOT NULL
    );
  `);
  return db;
}

// Converts workouts.day_of_week to JavaScript's getDay() numbering (0 = Sunday ... 6 = Saturday).
// ASSUMPTION: your column already uses 0 = Sunday ... 6 = Saturday. Change this if it doesn't:
//   Monday = 1 ... Sunday = 7  ->  return dayOfWeek % 7;
//   Sunday = 1 ... Saturday = 7 ->  return dayOfWeek - 1;
function toJsWeekday(dayOfWeek: number): number {
  return dayOfWeek;
}

// ASSUMPTION: start_time is 24-hour "HH:MM" or "HH:MM:SS".
function parseStartTime(value: string | null): { hour: number; minute: number } | null {
  const match = value?.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
}

// A date on the right weekday at the right time. scheduleNotification() only
// reads its weekday, hour and minute. Subtracting the lead time can roll the
// weekday back a day, which is correct because Date handles that for us.
function reminderTime(jsWeekday: number, hour: number, minute: number): Date {
  const now = new Date();
  const daysAhead = (jsWeekday - now.getDay() + 7) % 7;
  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysAhead,
    hour,
    minute,
    0,
    0
  );
  return new Date(start.getTime() - REMINDER_LEAD_MINUTES * 60_000);
}

// Which reminders should exist, keyed by workout id.
// Workouts with no day or start time can't be reminded about, so they're skipped.
function buildDesired(workouts: Workout[]): Map<number, DesiredReminder> {
  const desired = new Map<number, DesiredReminder>();

  for (const w of workouts) {
    if (w.day_of_week === null) continue;
    const start = parseStartTime(w.start_time);
    if (!start) continue;

    const jsWeekday = toJsWeekday(w.day_of_week);
    if (!Number.isInteger(jsWeekday) || jsWeekday < 0 || jsWeekday > 6) continue;

    const when = REMINDER_LEAD_MINUTES > 0 ? `in ${REMINDER_LEAD_MINUTES} minutes` : 'now';
    const duration = w.estimated_time ? ` (about ${w.estimated_time} min)` : '';

    desired.set(w.workout_id, {
      signature: [w.name, jsWeekday, start.hour, start.minute, w.estimated_time ?? ''].join('|'),
      time: reminderTime(jsWeekday, start.hour, start.minute),
      title: 'Workout time',
      body: `${w.name} starts ${when}${duration}.`,
    });
  }

  return desired;
}

// ---------------------------------------------------------------------------
// Public Functions
// ---------------------------------------------------------------------------

// Makes the scheduled reminders match the active schedule's workouts.
export function syncWorkoutReminders(): Promise<SyncResult> {
  return serialize(async (): Promise<SyncResult> => {
    try {
      const db = await getDb();

      const schedule = await getActiveSchedule();
      const workouts = schedule ? await getWorkoutsForSchedule(schedule.schedule_id) : [];
      const desired = buildDesired(workouts);

      // Rules that still exist (cancelAllNotifications() may have wiped some)
      const liveRuleIds = new Set((await getNotificationRules()).map((r) => r.id));
      const mappings = await db.getAllAsync<Mapping>(
        'SELECT workout_id, rule_id, signature FROM workout_reminders'
      );
      const kept = new Set<number>();

      // Remove reminders that are stale: workout deleted, schedule no longer
      // active, day/time/name changed, or the rule itself is gone.
      for (const m of mappings) {
        const want = desired.get(m.workout_id);
        if (want && want.signature === m.signature && liveRuleIds.has(m.rule_id)) {
          kept.add(m.workout_id);
          continue;
        }
        if (liveRuleIds.has(m.rule_id)) await cancelNotification(m.rule_id);
        await db.runAsync('DELETE FROM workout_reminders WHERE workout_id = ?', m.workout_id);
      }

      // Add reminders that are missing or were just removed for being stale
      for (const [workoutId, want] of desired) {
        if (kept.has(workoutId)) continue;

        const result = await scheduleNotification(want.time, want.title, want.body, {
          type: 'weekly',
        });
        if (!result.ok) return result;

        // If the app dies right here, the rule exists with no mapping and the
        // next sync would add a duplicate. The window is tiny, so it's accepted.
        await db.runAsync(
          'INSERT INTO workout_reminders (workout_id, rule_id, signature) VALUES (?, ?, ?)',
          workoutId,
          result.id,
          want.signature
        );
      }

      return { ok: true, count: desired.size };
    } catch (e) {
      return {
        ok: false,
        reason: 'error',
        message: e instanceof Error ? e.message : 'Failed to sync workout reminders.',
      };
    }
  });
}

// Removes every workout reminder (does not touch other reminders).
export function clearWorkoutReminders(): Promise<void> {
  return serialize(async () => {
    const db = await getDb();
    const mappings = await db.getAllAsync<Mapping>(
      'SELECT workout_id, rule_id, signature FROM workout_reminders'
    );
    for (const m of mappings) {
      await cancelNotification(m.rule_id);
    }
    await db.runAsync('DELETE FROM workout_reminders');
  });
}