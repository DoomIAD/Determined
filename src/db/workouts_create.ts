import { dbPromise } from "./database";
import { getUserId } from "./userAttributes";

export async function createWorkout({
  scheduleID,
  name,
  description,
  dayOfWeek,
  startTime,
  iconId,
}: {
  scheduleID: number;
  name: string;
  description: string | null;
  dayOfWeek: number;
  startTime: string;
  iconId: number;
}) {
  const db = await dbPromise;
  const userId = await getUserId();

  if (userId == null) {
    throw new Error("createWorkout: no user ID available");
  }

  const result = await db.runAsync(
    `INSERT INTO workouts (schedule_id, user_id, name, description, day_of_week, start_time, icon_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [scheduleID, userId, name, description, dayOfWeek, startTime, iconId]
  );

  return result;
}
