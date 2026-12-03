import { dbPromise } from "./database";
import { getUserId } from "./userAttributes";
/*
CREATE TABLE IF NOT EXISTS schedules (
    schedule_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,

    name TEXT NOT NULL,
    recurrence_type INTEGER,
    is_active INTEGER NOT NULL DEFAULT 0
);
*/
// Gets the list of schedules and puts the active one on top and then orders by newest first
export async function getSchedules() {
    const db = await dbPromise;

    const result = await db.getAllAsync<{
        schedule_id: number;
        user_id: number;
        name: string;
        recurrence_type: number;
        is_active: number;
    }>(
        `SELECT
            schedule_id,
            user_id,
            name,
            recurrence_type,
            is_active
         FROM schedules
         WHERE is_deleted = 0 OR is_deleted IS NULL
         ORDER BY 
            is_active DESC,
            schedule_id ASC`,
        []
    );

    return result;
}

// Goes through all schedules and sets the specified one as active, others as inactive
export async function updateActiveSchedule(scheduleID: number) {
    const db = await dbPromise;

    const result = await db.runAsync(
        `UPDATE schedules
         SET is_active = CASE WHEN schedule_id = ? THEN 1 ELSE 0 END`,
        [scheduleID]
    );

    return result;
}

// Creates a new schedule and sets it as inactive
export async function createSchedule(
    userId: number,
    scheduleName: string,
    recurrenceType: number,
    synced: number = 0,
    serverScheduleId?: number
) {
    const db = await dbPromise;

    await db.execAsync("PRAGMA foreign_keys = OFF;");
    try {
        if (serverScheduleId) {
            return await db.runAsync(
                `INSERT INTO schedules (schedule_id, user_id, name, recurrence_type, synced)
                 VALUES (?, ?, ?, ?, ?)`,
                [serverScheduleId, userId, scheduleName, recurrenceType, synced]
            );
        }

        return await db.runAsync(
            `INSERT INTO schedules (user_id, name, recurrence_type, synced)
             VALUES (?, ?, ?, ?)`,
            [userId, scheduleName, recurrenceType, synced]
        );
    } finally {
        await db.execAsync("PRAGMA foreign_keys = ON;");
    }
}

// Creates a new schedule and sets it as inactive
export async function deleteSchedule(
    scheduleID: number
) {
    const db = await dbPromise;

    const result = await db.runAsync(
        `DELETE FROM schedules WHERE schedule_id = ?`,
        [scheduleID]
    );

    return result;
}

export async function offlineDeleteSchedule(
    scheduleID: number
) {
    const db = await dbPromise;

    const result = await db.runAsync(
        `UPDATE schedules 
         SET is_deleted = 1, synced = 0 
         WHERE schedule_id = ?`,
        [scheduleID]
    );

    return result;
}