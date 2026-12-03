import { dbPromise } from "./database";

// A user's body weight in kg for a given day (recordedAt defaults to today when saving).
export type WeightEntry = {
    userId: number;
    weightKg: number;
    entryDate?: string;
};

// Saves a weight entry, replacing the existing one if the user already logged a weight for that date.
export async function setWeight(
    { userId, weightKg, synced = 0 }: { userId: number; weightKg: number; synced?: number }
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `
        INSERT INTO weight_entries (
            user_id,
            weight_kg,
            synced
        )
        VALUES (?, ?, ?)
        ON CONFLICT (user_id, entry_date)
        DO UPDATE SET
            weight_kg = excluded.weight_kg,
            synced = excluded.synced
        `,
        userId,
        weightKg,
        synced 
    );
}

// Gets the user's latest weight entry, or null if they haven't logged any.
export async function getMostRecentWeight(
    userId: number
): Promise<WeightEntry | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{
        user_id: number;
        entry_date: string;
        weight_kg: number;
    }>(
        `
        SELECT user_id, entry_date, weight_kg
        FROM weight_entries
        WHERE user_id = ?
        ORDER BY entry_date DESC
        LIMIT 1
        `,
        userId
    );

    if (!row) {
        return null;
    }

    return {
        userId: row.user_id,
        entryDate: row.entry_date,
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
        entry_date: string;
        weight_kg: number;
    }>(
        `
        SELECT user_id, entry_date, weight_kg
        FROM weight_entries
        WHERE user_id = ?
        ORDER BY entry_date ASC
        `,
        userId
    );

    return rows.map((row) => ({
        userId: row.user_id,
        entryDate: row.entry_date,
        weightKg: row.weight_kg,
    }));
}