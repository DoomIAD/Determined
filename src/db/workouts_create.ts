import { dbPromise } from "./database";
import { exerciseDbPromise } from "./exerciseDatabase";

type Flag = 0 | 1;

export type ExerciseSelection = {
  exerciseId: number;
  name: string;
  force: string | null;
  level: string | null;
  mechanic: string | null;
  equipment: string | null;
  category: string | null;
  metValue: number | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  images: string[];
};

async function validateExerciseIds(exerciseIds: number[]): Promise<void> {
  const uniqueIds = [...new Set(exerciseIds)];

  if (uniqueIds.length === 0) return;

  const exerciseDb = await exerciseDbPromise;
  const placeholders = uniqueIds.map(() => "?").join(", ");

  const rows = await exerciseDb.getAllAsync<{ exercise_id: number }>(
    `SELECT exercise_id
     FROM exercises
     WHERE exercise_id IN (${placeholders})`,
    uniqueIds
  );

  const existingIds = new Set(rows.map((row) => row.exercise_id));
  const missingIds = uniqueIds.filter((id) => !existingIds.has(id));

  if (missingIds.length > 0) {
    throw new Error(
      `Unknown exercise IDs: ${missingIds.join(", ")}`
    );
  }
}

// Creates a workout template and links its exercises in one transaction.
// Pass workoutId when the workout already has an ID from the server;
// otherwise SQLite assigns one.
//
// Every ID in exerciseIds must already exist in the exercises table.
export async function createWorkout({
  workoutId: serverWorkoutId,
  name,
  description = null,
  dayOfWeek = null,
  startTime = null,
  estimatedTime = null,
  iconId = null,
  exerciseIds = [],
  synced = 0,
}: {
  workoutId?: number;
  name: string;
  description?: string | null;
  dayOfWeek?: number | null;
  startTime?: string | null;
  estimatedTime?: number | null;
  iconId?: number | null;
  exerciseIds?: number[];
  synced?: Flag;
}): Promise<number> {
  const db = await dbPromise;

  let finalWorkoutId = 0;

  await validateExerciseIds(exerciseIds);

  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      `INSERT INTO workouts
         (workout_id, name, description, day_of_week, start_time,
          estimated_time, icon_id, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        serverWorkoutId ?? null,
        name,
        description,
        dayOfWeek,
        startTime,
        estimatedTime,
        iconId,
        synced,
      ]
    );

    finalWorkoutId = result.lastInsertRowId;

    // An exercise can only appear once in a workout.
    const uniqueExerciseIds = [...new Set(exerciseIds)];

    for (let i = 0; i < uniqueExerciseIds.length; i++) {
      await db.runAsync(
        `INSERT INTO workout_exercises
           (workout_id, exercise_id, sort_order, sets_target,
            reps_target, synced, is_deleted)
         VALUES (?, ?, ?, NULL, NULL, ?, 0)`,
        [finalWorkoutId, uniqueExerciseIds[i], i + 1, synced]
      );
    }
  });

  return finalWorkoutId;
}

// Exercise data is already populated in the exercises table.
// This function only retrieves existing local exercises.

type ExerciseRow = {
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
};

function parseJsonArray(value: string | null): string[] {
  if (!value) return [];

  try {
    const parsed: unknown = JSON.parse(value);

    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

export async function getLocalExercises(): Promise<ExerciseSelection[]> {
  const db = await exerciseDbPromise;

  const result = await db.getAllAsync<ExerciseRow>(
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
     ORDER BY name COLLATE NOCASE ASC`
  );

return result.map((ex) => ({
  exerciseId: ex.exercise_id,
  name: ex.name,
  force: ex.force,
  level: ex.level,
  mechanic: ex.mechanic,
  equipment: ex.equipment,
  category: ex.category,
  metValue: ex.met_value,
  primaryMuscles: parseJsonArray(ex.primary_muscles),
  secondaryMuscles: parseJsonArray(ex.secondary_muscles),
  instructions: parseJsonArray(ex.instructions),
  images: parseJsonArray(ex.images),
}));
}