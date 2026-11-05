import { dbPromise } from "../db/database";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function downloadUserDataToLocalDb(userId: number) {
    if (!API_URL) {
        throw new Error("No api url available");
    }

    try {
        // make api call to get user info
        const endpoint = `${API_URL}/api/users/GetFullSyncData/users/${userId}`;

        const response = await fetch(endpoint, {
            method: "GET",
        });

        if (!response.ok) {
            throw new Error(`Error: ${response.status}`);
        }

        const syncData = await response.json();
        const db = await dbPromise;

        await db.execAsync(`PRAGMA foreign_keys = OFF;`);

        // try inserting recieved info
        try {
            await db.withTransactionAsync(async () => {
                if (syncData.userAttributes) {
                    const attr = syncData.userAttributes;
                    // user attributes
                    await db.runAsync(
                        `INSERT OR REPLACE INTO user_attributes (
                            user_id, birthdate, gender, height_cm, neck_circumference, waist_circumference, goal_weight
                        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [
                            userId,
                            attr.birthdate || null,
                            attr.gender || null,
                            attr.heightCm ?? attr.height_cm ?? null,
                            attr.neckCircumference ?? attr.neck_circumference ?? null,
                            attr.waistCircumference ?? attr.waist_circumference ?? null,
                            attr.goalWeight ?? attr.goal_weight ?? null
                        ]
                    );
                }

                // weight entries
                if (Array.isArray(syncData.weightEntries)) {
                    for (const entry of syncData.weightEntries) {
                        const entryDate = entry.entryDate || (entry.id && entry.id.entryDate) || null;
                        const weightKg = entry.weightKg ?? entry.weight_kg ?? 0;

                        if (entryDate) {
                            await db.runAsync(
                                `INSERT OR REPLACE INTO weight_entries (user_id, entry_date, weight_kg) 
                                 VALUES (?, ?, ?)`,
                                [userId, entryDate, weightKg]
                            );
                        }
                    }
                }

                // schedules
                const scheduleMap = new Map();
                for (const item of syncData.workouts) {
                    if (item.schedule && item.schedule.scheduleId) {
                        scheduleMap.set(item.schedule.scheduleId, item.schedule);
                    }
                }

                for (const schedule of scheduleMap.values()) {
                    const isActiveValue = schedule.isActive === true || schedule.isActive === 1 ? 1 : 0;

                    await db.runAsync(
                        `INSERT OR REPLACE INTO schedules (schedule_id, user_id, name, recurrence_type, is_active) 
                         VALUES (?, ?, ?, ?, ?)`,
                        [
                            schedule.scheduleId,
                            userId,
                            schedule.name || "Untitled Schedule",
                            schedule.recurrenceType ?? null,
                            isActiveValue
                        ]
                    );
                }

                // workouts
                for (const item of syncData.workouts) {
                    const workout = item.workout;
                    const workoutName = workout.workoutName || workout.name || "Untitled Workout";
                    const scheduleId = workout.scheduleId || (item.schedule ? item.schedule.scheduleId : null);

                    await db.runAsync(
                        `INSERT OR REPLACE INTO workouts (workout_id, user_id, schedule_id, name, description, day_of_week, start_time, estimated_time, icon_id) 
                         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            workout.workoutId, 
                            userId, 
                            scheduleId, 
                            workoutName, 
                            workout.workoutDescription || workout.description || null, 
                            workout.dayOfWeek || null, 
                            workout.startTime || null, 
                            workout.estimatedTime || null, 
                            workout.iconId || null
                        ]
                    );

                    // exercises
                    for (const exItem of item.exercises) {
                        const exercise = exItem.exercise;

                        if (exercise && exercise.exerciseId) {
                            await db.runAsync(
                                `INSERT OR REPLACE INTO exercises (
                                    exercise_id, name, force, level, mechanic, equipment, category, met_value, primary_muscles, secondary_muscles, instructions, images
                                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                                [
                                    exercise.exerciseId,
                                    exercise.exerciseName || exercise.name || "Unknown Exercise",
                                    exercise.force || null,
                                    exercise.level || null,
                                    exercise.mechanic || null,
                                    exercise.equipment || null,
                                    exercise.category || null,
                                    exercise.metValue || exercise.met_value || null,
                                    Array.isArray(exercise.primaryMuscles) ? JSON.stringify(exercise.primaryMuscles) : exercise.primaryMuscles || null,
                                    Array.isArray(exercise.secondaryMuscles) ? JSON.stringify(exercise.secondaryMuscles) : exercise.secondaryMuscles || null,
                                    Array.isArray(exercise.instructions) ? JSON.stringify(exercise.instructions) : exercise.instructions || null,
                                    Array.isArray(exercise.images) ? JSON.stringify(exercise.images) : exercise.image || exercise.images || null
                                ]
                            );
                        }

                        // workout exercises
                        await db.runAsync(
                            `INSERT OR REPLACE INTO workout_exercises (workout_id, exercise_id, sort_order, sets_target, reps_target) 
                             VALUES (?, ?, ?, ?, ?)`,
                            [
                                workout.workoutId, 
                                exercise.exerciseId, 
                                exercise.sortOrder || 0, 
                                exercise.setsTarget || 0, 
                                exercise.repsTarget || 0
                            ]
                        );

                        // set of workouts
                        for (const set of exItem.sets) {
                            await db.runAsync(
                                `INSERT OR REPLACE INTO workout_sets (workout_set_id, workout_id, exercise_id, reps, weight, completed_at) 
                                 VALUES (?, ?, ?, ?, ?, ?)`,
                                [
                                    set.workoutSetId, 
                                    workout.workoutId, 
                                    exercise.exerciseId, 
                                    set.reps || 0, 
                                    set.weight || 0, 
                                    set.completedAt || null
                                ]
                            );
                        }
                    }
                }
            });
        } finally {
            await db.execAsync(`PRAGMA foreign_keys = ON;`);
        }

        console.log("Local database successfully synced");

    } catch (error) {
        console.error("Failed to sync user data:", error);
        throw error;
    }
}

export async function clearLocalUserData() {
    const db = await dbPromise;

    await db.execAsync(`PRAGMA foreign_keys = OFF;`);

    try {
        await db.withTransactionAsync(async () => {
            await db.execAsync(`DELETE FROM workout_sets;`);
            await db.execAsync(`DELETE FROM workout_exercises;`);
            await db.execAsync(`DELETE FROM exercises;`);
            await db.execAsync(`DELETE FROM workouts;`);
            await db.execAsync(`DELETE FROM schedules;`);
            await db.execAsync(`DELETE FROM weight_entries;`);
            await db.execAsync(`DELETE FROM user_attributes;`);
        });
        console.log("Local database successfully wiped.");
    } finally {
        await db.execAsync(`PRAGMA foreign_keys = ON;`);
    }
}

// for testing
export async function logDatabaseColumns() {
    try {
        const db = await dbPromise;
        console.log("=========================================");
        console.log("🔍 LOCAL DATABASE SCHEMA & COLUMNS");
        console.log("=========================================");

        // 1. Get all user tables
        const tables: any = await db.getAllAsync(
            `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';`
        );

        if (!tables || tables.length === 0) {
            console.log("No tables found in the database.");
            return;
        }

        // 2. Loop through each table and inspect its columns using PRAGMA
        for (const tableObj of tables) {
            const tableName = tableObj.name;
            const columns = await db.getAllAsync(`PRAGMA table_info("${tableName}");`);

            console.log(`\n📁 TABLE: ${tableName}`);
            console.log("-----------------------------------------");
            // Each column object contains: cid, name, type, notnull, dflt_value, pk
            columns.forEach((col: any) => {
                const pkStatus = col.pk ? ` [PRIMARY KEY ${col.pk}]` : "";
                const nullStatus = col.notnull ? " NOT NULL" : "";
                console.log(`  - ${col.name} (${col.type})${nullStatus}${pkStatus}`);
            });
        }

        console.log("\n=========================================");
        console.log("🔍 END OF SCHEMA INSPECTION");
        console.log("=========================================");
    } catch (error) {
        console.error("Failed to inspect database schema:", error);
    }
}

// for testing
export async function logDatabaseRows() {
    try {
        const db = await dbPromise;
        console.log("=========================================");
        console.log("📊 LOCAL DATABASE ROWS & DATA CONTENT");
        console.log("=========================================");

        // 1. Get all user tables
        const tables: any = await db.getAllAsync(
            `SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';`
        );

        if (!tables || tables.length === 0) {
            console.log("No tables found in the database.");
            return;
        }

        // 2. Loop through each table and fetch all rows
        for (const tableObj of tables) {
            const tableName = tableObj.name;
            const rows = await db.getAllAsync(`SELECT * FROM "${tableName}";`);

            console.log(`\n📁 TABLE: ${tableName} (${rows.length} rows)`);
            console.log("-----------------------------------------");
            
            if (rows.length === 0) {
                console.log("  (Table is empty)");
            } else {
                // Pretty print the rows as formatted JSON for clear readability in the terminal
                console.log(JSON.stringify(rows, null, 2));
            }
        }

        console.log("\n=========================================");
        console.log("📊 END OF DATA INSPECTION");
        console.log("=========================================");
    } catch (error) {
        console.error("Failed to dump database rows:", error);
    }
}