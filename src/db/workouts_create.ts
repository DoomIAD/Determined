import { dbPromise } from "./database";
import { getUserId } from "./userAttributes";

export async function createWorkout(schedule_id: number, name: string, description: string, day_of_week: number, start_time: string, icon_id: number) {
    const db = await dbPromise;
    const userId = await getUserId();

    const result = await db.runAsync(
        `INSERT INTO workouts (schedule_id, user_id, name, description, day_of_week, start_time, icon_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [schedule_id, userId, name, description, day_of_week, start_time, icon_id]
    );

    return result ?? null;
}
