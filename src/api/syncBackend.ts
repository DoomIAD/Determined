import { dbPromise } from "../db/database";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
import * as SQLite from "expo-sqlite";
const db = SQLite.openDatabaseSync("fitness.db");
import { addNewSetToWorkoutExercise, createWorkoutApi, WorkoutPayload } from "./workout";
import { logWeightApi } from "./weightEntry";
import { createOrUpdateUserAttributes } from "./userAttributes";
import { createScheduleOnline, deleteScheduleOnline } from "../api/schedule";


export async function downloadUserDataToLocalDb(userId: number) {
    if (!API_BASE_URL) {
        throw new Error("No api url available");
    }

    try {
        // make api call to get user info
        const endpoint = `${API_BASE_URL}/api/users/GetFullSyncData/users/${userId}`;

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
                            user_id, birthdate, gender, height_cm, weight_kg, neck_circumference, waist_circumference, goal_weight
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                        [
                            userId,
                            attr.birthdate || null,
                            attr.gender || null,
                            attr.heightCm ?? attr.height_cm ?? null,
                            attr.weightKg ?? attr.weight_kg ?? null,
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
                const schedulesList = syncData.schedule || syncData.schedules || [];
                for (const schedule of schedulesList) {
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
                    const scheduleId = workout.scheduleId || null;

                    // format start time if it's an object
                    const formattedStartTime = 
                        typeof workout.startTime === 'object' && workout.startTime !== null
                            ? `${String(workout.startTime.hour ?? 0).padStart(2, '0')}:${String(workout.startTime.minute ?? 0).padStart(2, '0')}`
                            : workout.startTime || null;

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
                            formattedStartTime, 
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

    } catch (error) {
        console.error("Failed to sync user data:", error);
        throw error;
    }
}

// 
export async function syncPendingWorkoutsToCloud() {
  try {
 
    // check for any pending workouts that need to be synced
    const pendingWorkouts = await db.getAllAsync(
      "SELECT * FROM workouts WHERE synced = 0 AND is_deleted = 0;"
    );

    // if there are pending workouts, loop through them and send to the server
    if (pendingWorkouts && pendingWorkouts.length > 0) {
      for (const workoutItem of pendingWorkouts as any[]) {
        const workoutId = workoutItem.workout_id !== undefined ? workoutItem.workout_id : (workoutItem.id !== undefined ? workoutItem.id : workoutItem._id);

        try {
          const userId = workoutItem.userId || workoutItem.user_id;

          if (!userId) {
            console.error(`No user id`);
            continue;
          }

        let parsedExerciseIds: number[] = [];
        parsedExerciseIds = typeof workoutItem.exerciseIds === "string" 
            ? JSON.parse(workoutItem.exerciseIds) 
            : workoutItem.exerciseIds || [];
          

        const payload: WorkoutPayload = {
        userId: Number(userId), 
        scheduleId: workoutItem.scheduleId,
        name: workoutItem.name,
        description: workoutItem.description,
        dayOfWeek: workoutItem.dayOfWeek,
        startTime: workoutItem.startTime,
        iconId: workoutItem.iconId,
        exerciseIds: parsedExerciseIds,
        };

          if (!userId) {
            console.error(`No user id`);
            continue;
          }


        const isUpdated = Number(workoutItem.is_updated ?? 0) === 1;
        // make local db update to mark synced = 1 and update workout_id to the returned server ID
        const serverResponse = await createWorkoutApi(payload);
        const serverId = serverResponse?.id || serverResponse?.workoutId;

        if (!isUpdated && serverId && workoutId !== undefined) {
          await db.runAsync(
                    "UPDATE schedules SET workout_id = ? WHERE workout_id = ?;",
                    [serverId, workoutId]
                  );
          await db.runAsync(
              "UPDATE workouts SET workout_id = ?, synced = 1, is_updated = 0 WHERE workout_id = ?;",
              [serverId, workoutId]
          );
        }
        } 
        catch (itemError) {
          console.error(`error with ${workoutId}:`, itemError);
        }
      }
    }

    // check for any pending deletions in the workouts table
    const pendingWorkoutDeletions = await db.getAllAsync(`
      SELECT workout_id 
      FROM workouts
      WHERE synced = 0 AND is_deleted = 1;
    ` as any).catch(() => []);

    // if there exist workouts to delete, loop through them and send delete request to the server
    if (pendingWorkoutDeletions && pendingWorkoutDeletions.length > 0) {
      for (const workoutItem of pendingWorkoutDeletions as any[]) {
        try {
          const workoutId = workoutItem.workout_id;

          const deleteUrl = `${API_BASE_URL}/api/workout/DeleteWorkout/workouts/${workoutId}`;

          const response = await fetch(deleteUrl, { 
            method: "DELETE",
            headers: {
              "accept": "*/*"
            }
          });

          if (!response.ok && response.status !== 404) {
            throw new Error(`Errir: ${response.status}`);
          }

          // remove locally
          await db.runAsync(
            "DELETE FROM workouts WHERE workout_id = ?;",
            [workoutId]
          );

        } catch (workoutError) {
          console.error(`Error syncing workout deletion:`, workoutError);
        }
      }
    }



    // check for any pending deletions in the workout_exercises table
    const pendingDeletions = await db.getAllAsync(`
      SELECT we.* 
      FROM workout_exercises we
      JOIN workouts w ON we.workout_id = w.workout_id
      WHERE we.synced = 0 AND we.is_deleted = 1;
    ` as any).catch(() => []);

    // if there exist item to delete, loop through them and send delete request to the server
    if (pendingDeletions && pendingDeletions.length > 0) {
      for (const mapping of pendingDeletions as any[]) {
        try {
          const workoutId = mapping.workout_id;
          const exerciseId = mapping.exercise_id;


          const deleteUrl = `${API_BASE_URL}/api/workout/DeleteExerciseInWorkout/workouts/${workoutId}/exercises/${exerciseId}`;

          const response = await fetch(deleteUrl, { 
            method: "DELETE",
            headers: {
              "accept": "*/*"
            }
          });

          if (!response.ok && response.status !== 404) {
            throw new Error(`Failed to delete: ${response.status}`);
          }

          await db.runAsync(
            "DELETE FROM workout_exercises WHERE workout_id = ? AND exercise_id = ?;",
            [workoutId, exerciseId]
          );

          
        } catch (mappingError) {
          console.error(`Error:`, mappingError);
        }
      }
    }

    // check for any pending workout sets that need to be synced
    const pendingSets = await db.getAllAsync(`
      SELECT ws.* 
      FROM workout_sets ws
      JOIN workouts w ON ws.workout_id = w.workout_id
      WHERE ws.synced = 0 AND w.synced = 1;
    ` as any).catch(() => []);

    if (pendingSets && pendingSets.length > 0) {
      for (const setItem of pendingSets as any[]) {
        try {
          const localWorkoutSetId = setItem.workout_set_id ?? setItem.id;
          const workoutId = setItem.workout_id;
          const exerciseId = setItem.exercise_id;
          const reps = setItem.reps;
          const weight = setItem.weight;
          const completedAt = setItem.completed_at || new Date().toISOString();

          // Push new set to backend server
          const response = await addNewSetToWorkoutExercise({
            workoutId: Number(workoutId),
            exerciseId: Number(exerciseId),
            reps: Number(reps),
            weight: Number(weight),
          });

          const serverSetId = response?.workoutSetId ?? response?.id;

          // make local db update to mark synced = 1 and update workout_set_id to the returned server ID
          if (serverSetId && localWorkoutSetId !== undefined) {
            await db.runAsync(
              "UPDATE workout_sets SET workout_set_id = ?, synced = 1 WHERE workout_set_id = ?;",
              [serverSetId, localWorkoutSetId]
            );
          }
        } catch (setError) {
          console.error(`Error syncing workout set:`, setError);
        }
      }
    }


    // check schedules for any changes
    const pendingSchedules = await db.getAllAsync(
      "SELECT * FROM schedules WHERE synced = 0 AND is_deleted = 0;"
    ).catch(() => []);

    if (pendingSchedules && pendingSchedules.length > 0) {
      for (const scheduleItem of pendingSchedules as any[]) {
        const localScheduleId = scheduleItem.schedule_id ?? scheduleItem.id;

        try {
          const userId = scheduleItem.user_id ?? scheduleItem.userId;
          if (!userId) {
            console.error("No user id for schedule sync");
            continue;
          }

          const schedulePayload = {
            userId: Number(userId),
            name: scheduleItem.name,
            recurrenceType: scheduleItem.recurrence_type ?? scheduleItem.recurrenceType,
            isActive: scheduleItem.is_active === 1 || scheduleItem.isActive === true,
          };

          // get new schedule id and update local db id
          const serverResponse = await createScheduleOnline(schedulePayload);
          const serverScheduleId = serverResponse?.scheduleId ?? serverResponse?.scheduleId;

          // Update local db: mark synced = 1 and update local schedule_id to match the server ID
          if (serverScheduleId && localScheduleId !== undefined) {
            await db.runAsync(
              "UPDATE schedules SET schedule_id = ?, synced = 1 WHERE schedule_id = ?;",
              [serverScheduleId, localScheduleId]
            );
          }
        } catch (scheduleError) {
          console.error(`Error:`, scheduleError);
        }
      }
    }

    // check schedule table for deletion
    const pendingScheduleDeletions = await db.getAllAsync(`
      SELECT schedule_id 
      FROM schedules
      WHERE synced = 0 AND is_deleted = 1;
    ` as any).catch(() => []);

    if (pendingScheduleDeletions && pendingScheduleDeletions.length > 0) {
      for (const scheduleItem of pendingScheduleDeletions as any[]) {
        try {
          const scheduleId = scheduleItem.schedule_id;

          // delete schedule
          await deleteScheduleOnline(scheduleId);

          // remove locally
          await db.runAsync(
            "DELETE FROM schedules WHERE schedule_id = ?;",
            [scheduleId]
          );
        } catch (scheduleDeleteError) {
          console.error("Error syncing schedule deletion:", scheduleDeleteError);
        }
      }
    }


    // sync weight entries
    const pendingWeights = await db.getAllAsync(
      "SELECT * FROM weight_entries WHERE synced = 0;"
    ).catch(() => []);

    // if there are pending weight entries, loop through them and send to the server
    if (pendingWeights && pendingWeights.length > 0) {
      for (const weightItem of pendingWeights as any[]) {
        try {
          const userId = weightItem.user_id ?? weightItem.userId;
          const weightKg = weightItem.weight_kg ?? weightItem.weightKg;
          const entryDate = weightItem.entry_date ?? weightItem.entryDate;
            
          if (!userId || weightKg === undefined) {
            console.error("Missing user id or weight for sync");
            continue;
          }

          // update the server with the weight entry
          await logWeightApi({
            userId: Number(userId),
            weightKg: Number(weightKg),
          });

          // set to synced in local db
          await db.runAsync(
            "UPDATE weight_entries SET synced = 1 WHERE user_id = ? AND entry_date = ?;",
            [userId, entryDate]
          );
        } catch (weightError) {
          console.error("Error:", weightError);
        }
      }
    }

  } catch (error) {
    console.error("Error", error);
  }
// check for any pending user attributes that need to be synced
  const pendingAttributes = await db.getAllAsync(
      "SELECT * FROM user_attributes WHERE synced = 0;"
    ).catch(() => []);

    // if there are pending user attributes, loop through them and send to the server
    if (pendingAttributes && pendingAttributes.length > 0) {
      for (const attrItem of pendingAttributes as any[]) {
        try {
          const userId = attrItem.user_id ?? attrItem.userId;

          if (!userId) {
            console.error("Missing user id");
            continue;
          }
          let rawBirthdate = attrItem.birthdate;
          let formattedBirthdate = "";
          if (rawBirthdate) {
            formattedBirthdate = rawBirthdate.includes("T") 
              ? rawBirthdate.split("T")[0] 
              : rawBirthdate;
          }

          // Build the payload object so we can log it cleanly
          const payload = {
            userId: Number(userId),
            birthdate: formattedBirthdate,
            gender: attrItem.gender ?? null,
            heightCm: attrItem.height_cm ?? attrItem.heightCm ?? 0,
            weightKg: attrItem.weight_kg ?? attrItem.weightKg ?? 0,
            neckCircumference: attrItem.neck_circumference ?? attrItem.neckCircumference ?? 0,
            waistCircumference: attrItem.waist_circumference ?? attrItem.waist_circumference ?? 0,
            goalWeight: attrItem.goal_weight ?? attrItem.goalWeight ?? 0,
          };

          // send the user attributes to the server
          await createOrUpdateUserAttributes(payload);

          // mark local user attributes as synced
          await db.runAsync(
            "UPDATE user_attributes SET synced = 1 WHERE user_id = ?;",
            [userId]
          );
        } catch (error) {
          console.error("Error:", error);
        }
      }
    }


    
}
