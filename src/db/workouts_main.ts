import { dbPromise } from "./database";

export async function getActiveSchedule() {
    const db = await dbPromise;

    const result = await db.getFirstAsync<{
        schedule_id: number;
        user_id: number;
        name: string;
        recurrence_type: number | null;
        is_active: number;
    }>(
        `SELECT
            schedule_id,
            user_id,
            name,
            recurrence_type,
            is_active
         FROM schedules
         WHERE is_active = 1
         LIMIT 1`
    );

    return result ?? null;
}

export async function getWorkoutsForSchedule(scheduleID: number) {
    const db = await dbPromise;

    const result = await db.getAllAsync<{
        workout_id: number;
        user_id: number;
        schedule_id: number | null;
        name: string;
        description: string | null;
        day_of_week: number | null;
        start_time: string | null;
        estimated_time: number | null;
        icon_id: number | null;
        created_at: string;
        updated_at: string;
    }>(
        `SELECT
            workout_id,
            user_id,
            schedule_id,
            name,
            description,
            day_of_week,
            start_time,
            estimated_time,
            icon_id,
            created_at,
            updated_at
         FROM workouts
         WHERE schedule_id = ?
         ORDER BY day_of_week, start_time`,
        [scheduleID]
    );

    return result;
}

export async function deleteWorkout(workoutID: number) {
    const db = await dbPromise;

    const result = await db.runAsync(
        `DELETE FROM workouts WHERE workout_id = ?`,
        [workoutID]
    );

    return result;
}
