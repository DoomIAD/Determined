import { dbPromise } from "./database";
import { getUserId } from "./userAttributes";

export async function createWorkout({
  scheduleId,
  name,
  description,
  dayOfWeek,
  startTime,
  iconId,
  exerciseIds = [],
  synced = 0,
}: {
  scheduleId: number;
  name: string;
  description: string | null;
  dayOfWeek: number;
  startTime: string;
  iconId: number;
  exerciseIds?: number[];
  synced?: number;
}) {
  const db = await dbPromise;
  const userId = await getUserId();


  if (userId == null) {
    throw new Error("createWorkout: no user ID available");
  }

  let workoutResult: any;


  await db.withTransactionAsync(async () => {
    // add workouts
    workoutResult = await db.runAsync(
      `INSERT INTO workouts (schedule_id, user_id, name, description, day_of_week, start_time, icon_id, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [scheduleId, userId, name, description, dayOfWeek, startTime, iconId, synced]
    );

    const workoutId = workoutResult.lastInsertRowId;

    // add corresponding exercises to the workoute exercise table
    for (let i = 0; i < exerciseIds.length; i++) {
      const exerciseId = exerciseIds[i];
      const sortOrder = i + 1;

      await db.runAsync(
        `INSERT INTO workout_exercises (workout_id, exercise_id, sort_order, sets_target, reps_target, synced)
         VALUES (?, ?, ?, 0, 0, ?)`,
        [workoutId, exerciseId, sortOrder, synced]
      );
    }
  });

  return workoutResult;

}
