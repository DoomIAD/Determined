import { dbPromise } from "./database";

export type WorkoutSet = {
    workout_set_id: number;
    workout_id: number;
    exercise_id: number;
    reps: number | null;
    weight: number | null;
    completed_at: string | null;
};

export type ExerciseProgression = {
    workout_id: number;
    weight: number;
    completed_at: string | null;
};

export type RecentWorkout = {
    id: number;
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
    workout_set_id: number;
    reps: number | null;
    weight: number | null;
    completed_at: string | null;
};

export async function getWorkoutSetAll(): Promise<WorkoutSet[]> {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutSet>(
        `
        SELECT
            workout_set_id,
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        FROM workout_sets
        ORDER BY completed_at DESC
        `
    );
}

export async function getRecentWorkouts(
    limit: number = 10
): Promise<RecentWorkout[]> {
    const db = await dbPromise;

    const rows = await db.getAllAsync<RecentWorkout>(
        `
        SELECT
            w.workout_id AS id,
            w.name AS name,
            MAX(ws.completed_at) AS date,
            COUNT(DISTINCT we.exercise_id) AS exerciseCount
        FROM workouts w
        LEFT JOIN workout_exercises we
            ON we.workout_id = w.workout_id
        LEFT JOIN workout_sets ws
            ON ws.workout_id = w.workout_id
        GROUP BY
            w.workout_id,
            w.name
        ORDER BY date DESC
        LIMIT ?
        `,
        limit
    );

    return rows;
}

export async function getExerciseProgression(
    exerciseId: number
): Promise<ExerciseProgression[]> {
    const db = await dbPromise;

    return await db.getAllAsync<ExerciseProgression>(
        `
        SELECT
            workout_id,
            weight,
            completed_at
        FROM (
            SELECT
                workout_id,
                weight,
                completed_at,
                ROW_NUMBER() OVER (
                    PARTITION BY workout_id
                    ORDER BY weight DESC, completed_at DESC
                ) AS rn
            FROM workout_sets
            WHERE exercise_id = ?
              AND weight IS NOT NULL
        )
        WHERE rn = 1
        ORDER BY completed_at ASC
        `,
        exerciseId
    );
}

export async function getPastExercises(
    limit: number = 10
): Promise<PastExercise[]> {
    const db = await dbPromise;

    return await db.getAllAsync<PastExercise>(
        `
        SELECT
            e.exercise_id AS id,
            e.name AS name,
            MAX(ws.completed_at) AS date
        FROM workout_sets ws
        INNER JOIN exercises e
            ON e.exercise_id = ws.exercise_id
        GROUP BY
            e.exercise_id,
            e.name
        ORDER BY date DESC
        LIMIT ?
        `,
        limit
    );
}

export async function getExerciseSets(
    exerciseId: number
): Promise<WorkoutSet[]> {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutSet>(
        `
        SELECT
            workout_set_id,
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        FROM workout_sets
        WHERE exercise_id = ?
        ORDER BY completed_at ASC
        `,
        exerciseId
    );
}

// workouts are reusable templates (e.g. "Push Day"), and every time one is
// performed new rows are added to workout_sets under the same workout_id.
// There is no session table, so a session is identified by the calendar day
// of completed_at. This returns the sets from the most recent session only.
export async function getWorkoutExerciseDetails(
    workoutId: number
): Promise<WorkoutExerciseDetail[]> {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutExerciseDetail>(
        `
        SELECT
            e.exercise_id,
            e.name AS exercise_name,
            ws.workout_set_id,
            ws.reps,
            ws.weight,
            ws.completed_at
        FROM workout_exercises we
        INNER JOIN exercises e
            ON e.exercise_id = we.exercise_id
        LEFT JOIN workout_sets ws
            ON ws.workout_id = we.workout_id
            AND ws.exercise_id = we.exercise_id
            AND DATE(ws.completed_at) = (
                SELECT DATE(MAX(latest.completed_at))
                FROM workout_sets latest
                WHERE latest.workout_id = we.workout_id
            )
        WHERE we.workout_id = ?
        ORDER BY e.name, ws.workout_set_id
        `,
        workoutId
    );
}

export async function getWorkoutName(
    workoutId: number
): Promise<string | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{ name: string }>(
        `
        SELECT name
        FROM workouts
        WHERE workout_id = ?
        `,
        workoutId
    );

    return row?.name ?? null;
}

// There is no session table, so a completed workout is one workout_id
// performed on one calendar day (same definition the detail screen uses).
export async function getCompletedWorkoutCount(): Promise<number> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{ count: number }>(
        `
        SELECT COUNT(*) AS count
        FROM (
            SELECT DISTINCT
                workout_id,
                DATE(completed_at) AS day
            FROM workout_sets
            WHERE completed_at IS NOT NULL
        )
        `
    );

    return row?.count ?? 0;
}

// Number of distinct days with at least one logged set in the last 7 days
// (today and the 6 days before it), so the result is always 0-7.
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