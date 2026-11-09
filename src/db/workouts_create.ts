import { dbPromise } from "./database";
import { getUserId } from "./userAttributes";

export async function createWorkout({
  workoutId: serverWorkoutId,
  scheduleId,
  name,
  description,
  dayOfWeek,
  startTime,
  iconId,
  exerciseIds = [],
  synced = 0,
}: {
  workoutId?: number;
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

  let finalWorkoutId = 0;

  await db.withTransactionAsync(async () => {
    if (serverWorkoutId) {
      // if a workout id is provided insert into workout with id
      await db.runAsync(
        `INSERT INTO workouts (user_id, workout_id, schedule_id, name, description, day_of_week, start_time, icon_id, synced) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [userId, serverWorkoutId, scheduleId, name, description, dayOfWeek, startTime, iconId, synced]
      );
      finalWorkoutId = serverWorkoutId;
    } else {
      const result = await db.runAsync(
        `INSERT INTO workouts (user_id, schedule_id, name, description, day_of_week, start_time, icon_id, synced) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
        [userId, scheduleId, name, description, dayOfWeek, startTime, iconId, synced]
      );
      finalWorkoutId = result.lastInsertRowId;
    }

    // add corresponding exercises to workout exercise table
    for (let i = 0; i < exerciseIds.length; i++) {
      const exerciseId = exerciseIds[i];
      const sortOrder = i + 1;

      await db.runAsync(
        `INSERT INTO workout_exercises (workout_id, exercise_id, sort_order, sets_target, reps_target, synced)
         VALUES (?, ?, ?, 0, 0, ?)`,
        [finalWorkoutId, exerciseId, sortOrder, synced]
      );
    }
  });

  return finalWorkoutId;
}
