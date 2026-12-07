import { ExerciseResponse } from "@/api/exercise";
import { dbPromise } from "./database";

export async function createWorkout({
  userId,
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
  userId: number | null;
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

// arrays are stored as JSON text; undefined becomes NULL
const toJson = (value: unknown) =>
  value === undefined || value === null ? null : JSON.stringify(value);

export async function saveExercisesLocally(list: ExerciseResponse[]) {
  const db = await dbPromise;

  await db.withTransactionAsync(async () => {
    for (const ex of list) {
      await db.runAsync(
        `INSERT INTO exercises
           (exercise_id, name, force, level, mechanic, equipment, category,
            met_value, primary_muscles, secondary_muscles, instructions, images)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(exercise_id) DO UPDATE SET
           name              = excluded.name,
           force             = COALESCE(excluded.force, force),
           level             = COALESCE(excluded.level, level),
           mechanic          = COALESCE(excluded.mechanic, mechanic),
           equipment         = COALESCE(excluded.equipment, equipment),
           category          = COALESCE(excluded.category, category),
           met_value         = COALESCE(excluded.met_value, met_value),
           primary_muscles   = COALESCE(excluded.primary_muscles, primary_muscles),
           secondary_muscles = COALESCE(excluded.secondary_muscles, secondary_muscles),
           instructions      = COALESCE(excluded.instructions, instructions),
           images            = COALESCE(excluded.images, images)`,
        [
          ex.exerciseId,
          ex.name,
          ex.force ?? null,
          ex.level ?? null,
          ex.mechanic ?? null,
          ex.equipment ?? null,
          ex.category ?? null,
          ex.metValue ?? null,
          toJson(ex.primaryMuscles),
          toJson(ex.secondaryMuscles),
          toJson(ex.instructions),
          toJson(ex.images),
        ],
      );
    }
  });
};

export async function getLocalExercises() {
  const db = await dbPromise;

  const result = await db.getAllAsync<any>(
    `SELECT * FROM exercises ORDER BY name ASC`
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
    primaryMuscles: JSON.parse(ex.primary_muscles || "[]"),
    secondaryMuscles: JSON.parse(ex.secondary_muscles || "[]"),
    instructions: JSON.parse(ex.instructions || "[]"),
    images: JSON.parse(ex.images || "[]"),
  }));
}