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
         WHERE is_active = 1 AND (is_deleted IS NULL OR is_deleted = 0)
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
         WHERE schedule_id = ? AND (is_deleted IS NULL OR is_deleted = 0)
         ORDER BY day_of_week, start_time`,
        [scheduleID]
    );

    return result;
}

export async function getWorkoutById(workoutId: number) {
    const db = await dbPromise;

    const result = await db.getFirstAsync<{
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
         WHERE workout_id = ?`,
        [workoutId]
    );

    return result ?? null;
}

export async function getExercisesForWorkout(workoutId: number) {
    const db = await dbPromise;

    const result = await db.getAllAsync<any>(
        `SELECT 
            we.workout_id,
            we.exercise_id,
            we.sort_order,
            we.sets_target,
            we.reps_target,
            e.name,
            e.\`force\` AS force,
            e.level,
            e.mechanic,
            e.equipment,
            e.category,
            e.met_value,
            e.primary_muscles,
            e.secondary_muscles,
            e.instructions,
            e.images
         FROM workout_exercises we
         INNER JOIN exercises e ON we.exercise_id = e.exercise_id
         WHERE we.workout_id = ?
         ORDER BY we.sort_order ASC`,
        [workoutId]
    );

    return result.map((row) => {
        let parsedInstructions: string[] = [];
        let parsedPrimaryMuscles: string[] = [];
        let parsedSecondaryMuscles: string[] = [];
        let parsedImages: string[] = [];

        // Helper to safely parse JSON arrays stored in text columns
        const safeParseJson = (val: string) => {
            if (!val) return [];
            try {
                const parsed = JSON.parse(val);
                return Array.isArray(parsed) ? parsed : [val];
            } catch {
                return [val];
            }
        };

        return {
            ...row,
            instructions: safeParseJson(row.instructions),
            primary_muscles: safeParseJson(row.primary_muscles),
            secondary_muscles: safeParseJson(row.secondary_muscles),
            images: safeParseJson(row.images),
        };
    });
}

export async function getLoggedSetsForWorkout(workoutId: number) {
    const db = await dbPromise;

    const result = await db.getAllAsync(
        `SELECT 
            workout_set_id,
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
         FROM workout_sets
         WHERE workout_id = ?
         ORDER BY completed_at ASC`,
        [workoutId]
    );

    return result;
}

export async function getLoggedSetsForExercise(
    workoutId: number,
    exerciseId: number
) {
    const db = await dbPromise;

    const result = await db.getAllAsync(
        `SELECT 
            workout_set_id,
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
         FROM workout_sets
         WHERE workout_id = ? AND exercise_id = ?
         ORDER BY completed_at ASC`,
        [workoutId, exerciseId]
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

export async function offlineDeleteWorkout(workoutID: number) {
    const db = await dbPromise;

    const result = await db.runAsync(
        `UPDATE workouts 
         SET is_deleted = 1, synced = 0 
         WHERE workout_id = ?`,
        [workoutID]
    );

    return result;
}

export async function updateWorkout({
  workoutId,
  scheduleId,
  name,
  description,
  dayOfWeek,
  startTime,
  iconId,
  exerciseIds = [],
  synced = 0,
}: {
  workoutId: number;
  scheduleId?: number;
  name: string;
  description: string | null;
  dayOfWeek: number;
  startTime: string;
  iconId: number;
  exerciseIds?: number[];
  synced?: number;
}) {
  const db = await dbPromise;

  await db.withTransactionAsync(async () => {
    // update workouts table
    if (scheduleId !== undefined && scheduleId !== null) {
      await db.runAsync(
        `UPDATE workouts 
         SET schedule_id = ?,
             name = ?,
             description = ?,
             day_of_week = ?,
             start_time = ?,
             icon_id = ?,
             synced = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE workout_id = ?;`,
        [scheduleId, name, description, dayOfWeek, startTime, iconId, synced, workoutId]
      );
    } else {
      await db.runAsync(
        `UPDATE workouts 
         SET name = ?,
             description = ?,
             day_of_week = ?,
             start_time = ?,
             icon_id = ?,
             synced = ?,
             updated_at = CURRENT_TIMESTAMP
         WHERE workout_id = ?;`,
        [name, description, dayOfWeek, startTime, iconId, synced, workoutId]
      );
    }

    // remove old mapping
    await db.runAsync(
      `DELETE FROM workout_exercises WHERE workout_id = ?;`,
      [workoutId]
    );

    // put new exercise into workout exercise table with workout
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

  return workoutId;
}

export interface Exercise {
    exercise_id: number;
    name: string;
    force: string | null;
    level: string | null;
    mechanic: string | null;
    equipment: string | null;
    category: string | null;
    met_value: number | null;
    primary_muscles: string | null;
    secondary_muscles: string | null;
    instructions: string | null;
    images: string | null;
}

export async function getExerciseById(exerciseId: number): Promise<Exercise | null> {
    const db = await dbPromise;

    const result = await db.getFirstAsync<Exercise>(
        `SELECT
            exercise_id,
            name,
            force,
            level,
            mechanic,
            equipment,
            category,
            met_value,
            primary_muscles,
            secondary_muscles,
            instructions,
            images
         FROM exercises
         WHERE exercise_id = ?`,
        [exerciseId]
    );

    return result ?? null;
}