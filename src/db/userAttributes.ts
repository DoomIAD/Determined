import { dbPromise } from "./database";

export type Gender = "male" | "female" | "other";
export type Flag = 0 | 1;

export type UserAttributes = {
    user_id: number;
    birthdate: string | null; // 'YYYY-MM-DD'
    gender: Gender | null;
    height_cm: number | null;
    weight_kg: number | null;
    neck_circumference_cm: number | null;
    waist_circumference_cm: number | null;
    goal_weight_kg: number | null;
    updated_at: string;
    synced: Flag;
};

// Formats a Date as 'YYYY-MM-DD' using the device's local calendar date,
// matching the schema. (toISOString() would convert to UTC and can shift the day.)
function toDateOnly(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export async function getUserAttributes(userId: number): Promise<UserAttributes | null> {
    const db = await dbPromise;

    const result = await db.getFirstAsync<UserAttributes>(
        `SELECT user_id,
                birthdate,
                gender,
                height_cm,
                weight_kg,
                neck_circumference_cm,
                waist_circumference_cm,
                goal_weight_kg,
                updated_at,
                synced
         FROM user_attributes
         WHERE user_id = ?
         LIMIT 1`,
        [userId]
    );

    return result ?? null;
}

// Saves the user ID from the cloud users table
export async function setUserId(userId: number): Promise<void> {
    const db = await dbPromise;

    const result = await db.runAsync(
        `UPDATE user_attributes
         SET user_id = ?,
             updated_at = CURRENT_TIMESTAMP`,
        userId
    );

    // No row exists yet (first sign-up), so create it
    if (result.changes === 0) {
        await db.runAsync(
            `INSERT INTO user_attributes (user_id) VALUES (?)`,
            userId
        );
    }
}

// Update attributes for the profile_attributes screen
export async function updateUserAttributes(
    birthdate: Date | null,
    gender: Gender | null,
    heightCm: number | null,
    weightKg: number | null,
    neckCircumferenceCm: number | null,
    waistCircumferenceCm: number | null,
    synced: Flag = 1
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `UPDATE user_attributes
         SET birthdate = ?,
             gender = ?,
             height_cm = ?,
             weight_kg = ?,
             neck_circumference_cm = ?,
             waist_circumference_cm = ?,
             updated_at = CURRENT_TIMESTAMP,
             synced = ?
        WHERE user_id = (
            SELECT user_id FROM user_attributes LIMIT 1)`,
        birthdate ? toDateOnly(birthdate) : null,
        gender,
        heightCm,
        weightKg,
        neckCircumferenceCm,
        waistCircumferenceCm,
        synced
    );
}

// Updates goal weight (kg) and marks the row's sync state
export async function updateGoalWeight(
    goalWeightKg: number,
    synced: Flag = 0
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `UPDATE user_attributes
         SET goal_weight_kg = ?,
             updated_at = CURRENT_TIMESTAMP,
             synced = ?`,
        goalWeightKg,
        synced
    );
}

// Gets the local user's ID
export async function getUserId(): Promise<number | null> {
    const db = await dbPromise;

    const result = await db.getFirstAsync<{ user_id: number }>(
        "SELECT user_id FROM user_attributes LIMIT 1"
    );

    return result?.user_id ?? null;
}

// Gets goal weight (kg)
export async function getGoalWeight(): Promise<number | null> {
    const db = await dbPromise;

    const result = await db.getFirstAsync<{ goal_weight_kg: number | null }>(
        "SELECT goal_weight_kg FROM user_attributes LIMIT 1"
    );

    return result?.goal_weight_kg ?? null;
}

// Sets goal weight (kg) without touching the sync flag
export async function setGoalWeight(goalWeightKg: number): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `UPDATE user_attributes
         SET goal_weight_kg = ?,
             updated_at = CURRENT_TIMESTAMP`,
        goalWeightKg
    );
}