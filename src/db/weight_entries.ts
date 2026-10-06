import { dbPromise } from "./database";

// A user's body weight in kg for a given day (recordedAt defaults to today when saving).
export type WeightEntry = {
    userId: number;
    weightKg: number;
    recordedAt?: string;
};

// Saves a weight entry, replacing the existing one if the user already logged a weight for that date.
export async function setWeight(
    { userId, weightKg, recordedAt }: WeightEntry
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `
        INSERT INTO weight_entries (
            user_id,
            recorded_at,
            weight_kg
        )
        VALUES (?, COALESCE(?, DATE('now')), ?)
        ON CONFLICT (user_id, recorded_at)
        DO UPDATE SET
            weight_kg = excluded.weight_kg
        `,
        userId,
        recordedAt ?? null,
        weightKg
    );
}

// Gets the user's latest weight entry, or null if they haven't logged any.
export async function getMostRecentWeight(
    userId: number
): Promise<WeightEntry | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{
        user_id: number;
        recorded_at: string;
        weight_kg: number;
    }>(
        `
        SELECT user_id, recorded_at, weight_kg
        FROM weight_entries
        WHERE user_id = ?
        ORDER BY recorded_at DESC
        LIMIT 1
        `,
        userId
    );

    if (!row) {
        return null;
    }

    return {
        userId: row.user_id,
        recordedAt: row.recorded_at,
        weightKg: row.weight_kg,
    };
}

// Gets all of the user's weight entries, oldest first.
export async function getWeightHistory(
    userId: number
): Promise<WeightEntry[]> {
    const db = await dbPromise;

    const rows = await db.getAllAsync<{
        user_id: number;
        recorded_at: string;
        weight_kg: number;
    }>(
        `
        SELECT user_id, recorded_at, weight_kg
        FROM weight_entries
        WHERE user_id = ?
        ORDER BY recorded_at ASC
        `,
        userId
    );

    return rows.map((row) => ({
        userId: row.user_id,
        recordedAt: row.recorded_at,
        weightKg: row.weight_kg,
    }));
}