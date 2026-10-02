import { dbPromise } from "./database";

export type WeightEntry = {
    userId: number;
    weightKg: number;
    recordedAt?: string;
};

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