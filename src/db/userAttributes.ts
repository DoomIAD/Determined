import { dbPromise } from "./database";

export type UserAttributes = {
    user_id: number;
    birthdate: string | null;
    gender: "male" | "female" | "other" | null;
    height_cm: number | null;
    neck_circumference: number | null;
    waist_circumference: number | null;
    goal_weight: number | null;
    weight_kg: number | null;
};

// export async function getUserAttributes(): Promise<UserAttributes | null> {
//     const db = await dbPromise;

//     const attributes = await db.getFirstAsync<UserAttributes>(
//         "SELECT * FROM user_attributes LIMIT 1"
//     );

//     return attributes ?? null;
// }

export async function getUserAttributes(userId: number): Promise<UserAttributes | null> {
    const db = await dbPromise;

    const result = await db.getFirstAsync<UserAttributes>(
        "SELECT * FROM user_attributes WHERE user_id = ? LIMIT 1",
        [userId]
    );

    return result ?? null;
}

// Saves the user ID from the cloud users table
export async function setUserId(userId: number): Promise<void> {
  const db = await dbPromise;

  const result = await db.runAsync(
    `UPDATE user_attributes SET user_id = ?`,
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
    gender: "male" | "female" | "other" | null,
    heightCm: number | null,
    weightKg: number | null,
    neckCircumference: number | null,
    waistCircumference: number | null,
    synced: number = 1
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `UPDATE user_attributes
         SET birthdate = ?,
             gender = ?,
             height_cm = ?,
             weight_kg = ?,
             neck_circumference = ?,
             waist_circumference = ?,
             synced = ?`,
        birthdate?.toISOString() ?? null,
        gender ?? null,
        heightCm ?? null,
        weightKg ?? null,
        neckCircumference ?? null,
        waistCircumference ?? null,
        synced
    );
}

// Updates goal weight
export async function updateGoalWeight(
    goalWeight: number,
    synced: number = 0
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `UPDATE user_attributes
         SET goal_weight = ?, synced = ?`,
        goalWeight,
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

// Gets goal weight
export async function getGoalWeight(): Promise<number | null> {
    const db = await dbPromise;

    const result = await db.getFirstAsync<{ goal_weight: number }>(
        "SELECT goal_weight FROM user_attributes LIMIT 1"
    );

    return result?.goal_weight ?? null;
}

// Sets goal weight
export async function setGoalWeight(goal_weight: number): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `UPDATE user_attributes
         SET goal_weight = ?`,
        goal_weight
    );
}