import { dbPromise } from "./database";

type Flag = 0 | 1;

// --------------------------------------------------
// WORKOUT QUERIES
// --------------------------------------------------

export type WorkoutRow = {
    workout_id: number;
    name: string;
    description: string | null;
    day_of_week: number | null;
    start_time: string | null;
    estimated_time: number | null;
    icon_id: number | null;
    created_at: string;
    updated_at: string;
    synced: number;
    is_deleted: number;
};

// Get all active workouts.
export async function getAllWorkouts() {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutRow>(
        `SELECT *
         FROM workouts
         WHERE is_deleted = 0
         ORDER BY day_of_week, start_time`
    );
}

// Get workouts for a particular day.
// 0 = Sunday, 6 = Saturday.
export async function getWorkoutsForDay(dayOfWeek: number) {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutRow>(
        `SELECT *
         FROM workouts
         WHERE day_of_week = ?
           AND is_deleted = 0
         ORDER BY start_time`,
        [dayOfWeek]
    );
}

// Get a workout by ID.
export async function getWorkoutById(workoutId: number) {
    const db = await dbPromise;

    const result = await db.getFirstAsync<WorkoutRow>(
        `SELECT *
         FROM workouts
         WHERE workout_id = ?
           AND is_deleted = 0`,
        [workoutId]
    );

    return result ?? null;
}

// --------------------------------------------------
// WORKOUT EXERCISES
// --------------------------------------------------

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

// Safely parse JSON arrays stored in SQLite TEXT columns.
function safeParseJson(value: string | null): string[] {
    if (!value) return [];

    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [value];
    } catch {
        return [value];
    }
}

// Get all active exercises belonging to a workout.
export async function getExercisesForWorkout(workoutId: number) {
    const db = await dbPromise;

    const result = await db.getAllAsync(
        `SELECT
            we.workout_id,
            we.exercise_id,
            we.sort_order,
            we.sets_target,
            we.reps_target,
            e.name,
            e.force,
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
         INNER JOIN exercises e
            ON we.exercise_id = e.exercise_id
         WHERE we.workout_id = ?
           AND we.is_deleted = 0
         ORDER BY we.sort_order ASC`,
        [workoutId]
    );

    return result.map((row: any) => ({
        ...row,
        instructions: safeParseJson(row.instructions),
        primary_muscles: safeParseJson(row.primary_muscles),
        secondary_muscles: safeParseJson(row.secondary_muscles),
        images: safeParseJson(row.images),
    }));
}

// Get an exercise directly from the exercises table.
export async function getExerciseById(
    exerciseId: number
): Promise<Exercise | null> {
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

// --------------------------------------------------
// WORKOUT HISTORY / LOGGED SETS
// --------------------------------------------------

export type WorkoutSetRow = {
    workout_set_id: number;
    session_id: number;
    exercise_id: number;
    set_number: number;
    reps: number | null;
    weight_kg: number | null;
    completed_at: string | null;
};

// Get all logged sets for a workout template.
// A workout can have multiple sessions over time.
export async function getLoggedSetsForWorkout(workoutId: number) {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutSetRow>(
        `SELECT
            ws.workout_set_id,
            ws.session_id,
            ws.exercise_id,
            ws.set_number,
            ws.reps,
            ws.weight_kg,
            ws.completed_at
         FROM workout_sets ws
         INNER JOIN workout_sessions s
            ON ws.session_id = s.session_id
         WHERE s.workout_id = ?
         ORDER BY s.started_at ASC, ws.completed_at ASC`,
        [workoutId]
    );
}

// Get all logged sets for a particular exercise
// across every session of a workout template.
export async function getLoggedSetsForExercise(
    workoutId: number,
    exerciseId: number
) {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutSetRow>(
        `SELECT
            ws.workout_set_id,
            ws.session_id,
            ws.exercise_id,
            ws.set_number,
            ws.reps,
            ws.weight_kg,
            ws.completed_at
         FROM workout_sets ws
         INNER JOIN workout_sessions s
            ON ws.session_id = s.session_id
         WHERE s.workout_id = ?
           AND ws.exercise_id = ?
         ORDER BY s.started_at ASC, ws.completed_at ASC`,
        [workoutId, exerciseId]
    );
}

// Get logged sets for a specific workout session.
export async function getLoggedSetsForSession(sessionId: number) {
    const db = await dbPromise;

    return await db.getAllAsync<WorkoutSetRow>(
        `SELECT
            workout_set_id,
            session_id,
            exercise_id,
            set_number,
            reps,
            weight_kg,
            completed_at
         FROM workout_sets
         WHERE session_id = ?
         ORDER BY exercise_id, set_number`,
        [sessionId]
    );
}

// --------------------------------------------------
// DELETE WORKOUT
// --------------------------------------------------

// Permanently delete a workout.
// Workout exercises are deleted through ON DELETE CASCADE.
// Workout sessions survive, with workout_id becoming NULL.
export async function deleteWorkout(workoutId: number) {
    const db = await dbPromise;

    return await db.runAsync(
        `DELETE FROM workouts
         WHERE workout_id = ?`,
        [workoutId]
    );
}

// Soft-delete a workout for synchronization.
// The workout and its exercises remain in the database.
export async function offlineDeleteWorkout(workoutId: number) {
    const db = await dbPromise;

    return await db.runAsync(
        `UPDATE workouts
         SET is_deleted = 1,
             synced = 0
         WHERE workout_id = ?`,
        [workoutId]
    );
}

// --------------------------------------------------
// UPDATE WORKOUT
// --------------------------------------------------

export async function updateWorkout({
    workoutId,
    name,
    description,
    dayOfWeek,
    startTime,
    estimatedTime,
    iconId,
    exerciseIds = [],
    synced = 0,
}: {
    workoutId: number;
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

    const targetWorkoutId = Number(workoutId);

    // Validate workout.
    const existingWorkout = await db.getFirstAsync<{
        workout_id: number;
    }>(
        `SELECT workout_id
         FROM workouts
         WHERE workout_id = ?
           AND is_deleted = 0`,
        [targetWorkoutId]
    );

    if (!existingWorkout) {
        throw new Error(
            `Workout not found in local database: ${targetWorkoutId}`
        );
    }

    // Validate and normalize exercise IDs.
    const normalizedExerciseIds = [
        ...new Set(exerciseIds.map(Number))
    ];

    for (const exerciseId of normalizedExerciseIds) {
        if (!Number.isInteger(exerciseId)) {
            throw new Error(`Invalid exercise ID: ${exerciseId}`);
        }

        const existingExercise = await db.getFirstAsync<{
            exercise_id: number;
        }>(
            `SELECT exercise_id
             FROM exercises
             WHERE exercise_id = ?`,
            [exerciseId]
        );

        if (!existingExercise) {
            throw new Error(
                `Exercise not found in local database: ${exerciseId}`
            );
        }
    }

    await db.withTransactionAsync(async () => {

        // Update workout template.
        await db.runAsync(
            `UPDATE workouts
             SET name = ?,
                 description = ?,
                 day_of_week = ?,
                 start_time = ?,
                 estimated_time = ?,
                 icon_id = ?,
                 synced = ?
             WHERE workout_id = ?`,
            [
                name,
                description ?? null,
                dayOfWeek ?? null,
                startTime ?? null,
                estimatedTime ?? null,
                iconId ?? null,
                synced,
                targetWorkoutId,
            ]
        );

        if (synced === 0) {

            // Soft-delete existing workout exercises.
            await db.runAsync(
                `UPDATE workout_exercises
                 SET is_deleted = 1,
                     synced = 0
                 WHERE workout_id = ?
                   AND is_deleted = 0`,
                [targetWorkoutId]
            );

            // Insert or reactivate selected exercises.
            for (
                let index = 0;
                index < normalizedExerciseIds.length;
                index++
            ) {
                const exerciseId = normalizedExerciseIds[index];

                await db.runAsync(
                    `INSERT INTO workout_exercises (
                        workout_id,
                        exercise_id,
                        sort_order,
                        sets_target,
                        reps_target,
                        synced,
                        is_deleted
                    )
                    VALUES (?, ?, ?, NULL, NULL, ?, 0)

                    ON CONFLICT(workout_id, exercise_id)
                    DO UPDATE SET
                        sort_order = excluded.sort_order,
                        synced = excluded.synced,
                        is_deleted = 0`,
                    [
                        targetWorkoutId,
                        exerciseId,
                        index + 1,
                        synced,
                    ]
                );
            }

        } else {

            // Hard-delete existing workout exercise relationships.
            await db.runAsync(
                `DELETE FROM workout_exercises
                 WHERE workout_id = ?`,
                [targetWorkoutId]
            );

            // Insert selected exercises.
            for (
                let index = 0;
                index < normalizedExerciseIds.length;
                index++
            ) {
                await db.runAsync(
                    `INSERT INTO workout_exercises (
                        workout_id,
                        exercise_id,
                        sort_order,
                        sets_target,
                        reps_target,
                        synced,
                        is_deleted
                    )
                    VALUES (?, ?, ?, NULL, NULL, ?, 0)`,
                    [
                        targetWorkoutId,
                        normalizedExerciseIds[index],
                        index + 1,
                        synced,
                    ]
                );
            }
        }
    });

    return targetWorkoutId;
}