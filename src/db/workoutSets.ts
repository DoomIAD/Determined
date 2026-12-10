import { dbPromise } from "./database";
import { exerciseDbPromise } from "./exerciseDatabase";

// All functions for workouts.tsx & showDetailedWorkout.tsx

// --------------------------------------------------
// TYPES
// --------------------------------------------------

export type WorkoutSet = {
    workout_set_id: number;
    session_id: number;
    exercise_id: number;
    set_number: number;
    reps: number | null;
    weight_kg: number | null;
    completed_at: string | null;
};

async function validateExerciseId(exerciseId: number): Promise<void> {
  const exerciseDb = await exerciseDbPromise;

  const exercise = await exerciseDb.getFirstAsync<{ exercise_id: number }>(
    `SELECT exercise_id
     FROM exercises
     WHERE exercise_id = ?`,
    [exerciseId]
  );

  if (!exercise) {
    throw new Error(`Exercise not found: ${exerciseId}`);
  }
}

export async function getOrCreateActiveWorkoutSession(
    workoutId: number
): Promise<number> {
    const db = await dbPromise;

    const activeSession = await db.getFirstAsync<{ session_id: number }>(
        `
        SELECT session_id
        FROM workout_sessions
        WHERE workout_id = ?
          AND ended_at IS NULL
        ORDER BY started_at DESC
        LIMIT 1
        `,
        [workoutId]
    );

    if (activeSession) {
        return activeSession.session_id;
    }

    const result = await db.runAsync(
        `INSERT INTO workout_sessions (workout_id, synced) VALUES (?, 0)`,
        [workoutId]
    );

    return result.lastInsertRowId;
}

export async function createWorkoutSessionLocally(
    workoutId: number,
    startedAt: string
): Promise<number> {
    const db = await dbPromise;
    const result = await db.runAsync(
        `INSERT INTO workout_sessions (workout_id, started_at, synced)
         VALUES (?, ?, 0)`,
        [workoutId, startedAt]
    );

    return result.lastInsertRowId;
}

export async function finishWorkoutSessionLocally(
    sessionId: number,
    endedAt: string
): Promise<void> {
    const db = await dbPromise;
    const result = await db.runAsync(
        `UPDATE workout_sessions
         SET ended_at = ?, synced = 0
         WHERE session_id = ?
           AND ended_at IS NULL`,
        [endedAt, sessionId]
    );

    if (result.changes === 0) {
        throw new Error(`Active workout session not found: ${sessionId}`);
    }
}

export type ExerciseProgression = {
    session_id: number;
    workout_id: number | null;
    weight_kg: number;
    completed_at: string | null;
};

export type RecentWorkout = {
    id: number;
    session_id: number;
    name: string;
    date: string | null;
    exerciseCount: number;
};

export type PastExercise = {
    id: number;
    name: string;
    date: string | null;
};

export type WorkoutExerciseDetail = {
    exercise_id: number;
    exercise_name: string;
    workout_set_id: number | null;
    session_id: number | null;
    set_number: number | null;
    reps: number | null;
    weight_kg: number | null;
    completed_at: string | null;
};

// --------------------------------------------------
// WORKOUT SETS
// --------------------------------------------------

// Gets every logged set across all sessions, newest first.
async function getWorkoutSetAll(): Promise<WorkoutSet[]> {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutSet>(
        `
        SELECT
            workout_set_id,
            session_id,
            exercise_id,
            set_number,
            reps,
            weight_kg,
            completed_at
        FROM workout_sets
        ORDER BY completed_at DESC
        `
    );
}

// --------------------------------------------------
// RECENT WORKOUTS
// --------------------------------------------------

// Gets the most recently completed workouts.
export async function getRecentWorkouts(
    limit: number = 10
): Promise<RecentWorkout[]> {
    const db = await dbPromise;

    return await db.getAllAsync<RecentWorkout>(
        `
        SELECT
            w.workout_id AS id,
            s.session_id,
            w.name AS name,
            s.started_at AS date,
            COUNT(DISTINCT ws.exercise_id) AS exerciseCount
        FROM workout_sessions s
        INNER JOIN workouts w
            ON w.workout_id = s.workout_id
        LEFT JOIN workout_sets ws
            ON ws.session_id = s.session_id
        WHERE w.is_deleted = 0 AND s.ended_at IS NOT NULL
        GROUP BY
            s.session_id,
            w.workout_id,
            w.name,
            s.started_at
        ORDER BY s.started_at DESC
        LIMIT ?
        `,
        [limit]
    );
}

// --------------------------------------------------
// EXERCISE PROGRESSION
// --------------------------------------------------

// Gets the heaviest weight lifted for an exercise in each session.
export async function getExerciseProgression(
    exerciseId: number
): Promise<ExerciseProgression[]> {
    const db = await dbPromise;

    return await db.getAllAsync<ExerciseProgression>(
        `
        SELECT
            session_id,
            workout_id,
            weight_kg,
            completed_at
        FROM (
            SELECT
                s.session_id,
                s.workout_id,
                ws.weight_kg,
                ws.completed_at,
                ROW_NUMBER() OVER (
                    PARTITION BY s.session_id
                    ORDER BY ws.weight_kg DESC, ws.completed_at DESC
                ) AS rn
            FROM workout_sets ws
            INNER JOIN workout_sessions s
                ON s.session_id = ws.session_id
            WHERE ws.exercise_id = ?
              AND ws.weight_kg IS NOT NULL
        )
        WHERE rn = 1
        ORDER BY completed_at ASC
        `,
        [exerciseId]
    );
}

// --------------------------------------------------
// PAST EXERCISES
// --------------------------------------------------

// Gets exercises that have logged sets, newest first.
export async function getPastExercises(
  limit: number = 10
): Promise<PastExercise[]> {
  const db = await dbPromise;
  const exerciseDb = await exerciseDbPromise;

  const history = await db.getAllAsync<{
    id: number;
    date: string | null;
  }>(
    `SELECT
       ws.exercise_id AS id,
       MAX(COALESCE(ws.completed_at, s.started_at)) AS date
     FROM workout_sets ws
     INNER JOIN workout_sessions s
       ON s.session_id = ws.session_id
     GROUP BY ws.exercise_id
     ORDER BY date DESC
     LIMIT ?`,
    [limit]
  );

  if (history.length === 0) return [];

  const ids = history.map((row) => row.id);
  const placeholders = ids.map(() => "?").join(", ");

  const exercises = await exerciseDb.getAllAsync<{
    exercise_id: number;
    name: string;
  }>(
    `SELECT exercise_id, name
     FROM exercises
     WHERE exercise_id IN (${placeholders})`,
    ids
  );

  const exerciseMap = new Map(
    exercises.map((exercise) => [
      exercise.exercise_id,
      exercise.name,
    ])
  );

  return history.flatMap((row) => {
    const name = exerciseMap.get(row.id);

    if (!name) return [];

    return [{
      id: row.id,
      name,
      date: row.date,
    }];
  });
}

// --------------------------------------------------
// EXERCISE SET HISTORY
// --------------------------------------------------

// Gets every logged set for an exercise across all sessions.
export async function getExerciseSets(
    exerciseId: number
): Promise<WorkoutSet[]> {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutSet>(
        `
        SELECT
            workout_set_id,
            session_id,
            exercise_id,
            set_number,
            reps,
            weight_kg,
            completed_at
        FROM workout_sets
        WHERE exercise_id = ?
        ORDER BY completed_at ASC
        `,
        [exerciseId]
    );
}

// --------------------------------------------------
// WORKOUT EXERCISE DETAILS
// --------------------------------------------------

// Gets exercises and sets from one session belonging to a workout template.
export async function getWorkoutExerciseDetails(
  workoutId: number,
  sessionId: number
): Promise<WorkoutExerciseDetail[]> {
  const db = await dbPromise;
  const exerciseDb = await exerciseDbPromise;

  // Retrieve workout exercises and logged sets from fitness.db.
  const rows = await db.getAllAsync<{
    exercise_id: number;
    workout_set_id: number | null;
    session_id: number | null;
    set_number: number | null;
    reps: number | null;
    weight_kg: number | null;
    completed_at: string | null;
  }>(
    `SELECT
       we.exercise_id,
       ws.workout_set_id,
       ws.session_id,
       ws.set_number,
       ws.reps,
       ws.weight_kg,
       ws.completed_at
     FROM workout_exercises we
     LEFT JOIN workout_sets ws
       ON ws.exercise_id = we.exercise_id
       AND ws.session_id = ?
     WHERE we.workout_id = ?
       AND we.is_deleted = 0
     ORDER BY we.sort_order ASC, ws.set_number ASC`,
    [sessionId, workoutId]
  );

  if (rows.length === 0) return [];

  const exerciseIds = [
    ...new Set(rows.map((row) => row.exercise_id)),
  ];

  const placeholders = exerciseIds.map(() => "?").join(", ");

  // Retrieve exercise names from exercises.db.
  const exercises = await exerciseDb.getAllAsync<{
    exercise_id: number;
    name: string;
  }>(
    `SELECT exercise_id, name
     FROM exercises
     WHERE exercise_id IN (${placeholders})`,
    exerciseIds
  );

  const exerciseMap = new Map(
    exercises.map((exercise) => [
      exercise.exercise_id,
      exercise.name,
    ])
  );

  return rows.flatMap((row) => {
    const exerciseName = exerciseMap.get(row.exercise_id);

    if (!exerciseName) return [];

    return [{
      ...row,
      exercise_name: exerciseName,
    }];
  });
}

// --------------------------------------------------
// WORKOUT NAME
// --------------------------------------------------

export async function getWorkoutName(
    workoutId: number
): Promise<string | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{ name: string }>(
        `
        SELECT name
        FROM workouts
        WHERE workout_id = ?
          AND is_deleted = 0
        `,
        [workoutId]
    );

    return row?.name ?? null;
}

// --------------------------------------------------
// WORKOUT COUNTS
// --------------------------------------------------

// Counts completed workout sessions.
// A session counts as completed when ended_at is not NULL.
export async function getCompletedWorkoutCount(): Promise<number> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{ count: number }>(
        `
        SELECT COUNT(*) AS count
        FROM workout_sessions
        WHERE ended_at IS NOT NULL
        `
    );

    return row?.count ?? 0;
}

// Counts days with at least one logged set in the last 7 days.
export async function getActiveDaysLast7(): Promise<number> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{ count: number }>(
        `
        SELECT COUNT(DISTINCT DATE(completed_at)) AS count
        FROM workout_sets
        WHERE completed_at IS NOT NULL
          AND DATE(completed_at) >= DATE('now', 'localtime', '-6 days')
          AND DATE(completed_at) <= DATE('now', 'localtime')
        `
    );

    return row?.count ?? 0;
}

// --------------------------------------------------
// INSERT WORKOUT SET
// --------------------------------------------------

// Inserts a set into an existing workout session.
// Weight is always stored in kilograms.
export async function insertWorkoutSetLocally(
    sessionId: number,
    exerciseId: number,
    setNumber: number,
    reps: number,
    weightKg: number,
    workoutSetId: number | null = null,
    completedAt: string | null = null,
    synced: 0 | 1 = 0
): Promise<number> {
    const db = await dbPromise;
    await validateExerciseId(exerciseId);

    const result = await db.runAsync(
        `
        INSERT INTO workout_sets (
            workout_set_id,
            session_id,
            exercise_id,
            set_number,
            reps,
            weight_kg,
            completed_at,
            synced
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(session_id, exercise_id, set_number)
        DO UPDATE SET
            reps = excluded.reps,
            weight_kg = excluded.weight_kg,
            completed_at = excluded.completed_at,
            synced = excluded.synced
        `,
        [
            workoutSetId,
            sessionId,
            exerciseId,
            setNumber,
            reps,
            weightKg,
            completedAt,
            synced,
        ]
    );

    return workoutSetId ?? result.lastInsertRowId;
}