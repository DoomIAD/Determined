import { dbPromise } from "./database";

export type Flag = 0 | 1;

// A user's body weight in kg for a given day ('YYYY-MM-DD').
// When saving, entryDate defaults to today's local date.
export type WeightEntry = {
    userId: number;
    weightKg: number;
    entryDate?: string;
};

type WeightRow = {
    user_id: number;
    entry_date: string;
    weight_kg: number;
};

function toWeightEntry(row: WeightRow): WeightEntry {
    return {
        userId: row.user_id,
        entryDate: row.entry_date,
        weightKg: row.weight_kg,
    };
}

// Saves a weight entry, replacing the existing one if the user already logged a weight for that date.
// Requires a matching row in user_attributes (foreign key), and weightKg must be > 0.
export async function setWeight(
    { userId, weightKg, entryDate, synced = 0 }: {
        userId: number;
        weightKg: number;
        entryDate?: string;
        synced?: Flag;
    }
): Promise<void> {
    const db = await dbPromise;

    // COALESCE falls back to the same local-date default the table uses,
    // so omitting entryDate still means "today".
    await db.runAsync(
        `
        INSERT INTO weight_entries (
            user_id,
            entry_date,
            weight_kg,
            synced
        )
        VALUES (?, COALESCE(?, DATE('now', 'localtime')), ?, ?)
        ON CONFLICT (user_id, entry_date)
        DO UPDATE SET
            weight_kg = excluded.weight_kg,
            synced = excluded.synced
        `,
        userId,
        entryDate ?? null,
        weightKg,
        synced
    );
}

// Gets the user's latest weight entry, or null if they haven't logged any.
export async function getMostRecentWeight(
    userId: number
): Promise<WeightEntry | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<WeightRow>(
        `
        SELECT user_id, entry_date, weight_kg
        FROM weight_entries
        WHERE user_id = ?
        ORDER BY entry_date DESC
        LIMIT 1
        `,
        userId
    );

    return row ? toWeightEntry(row) : null;
}

// Gets all of the user's weight entries, oldest first.
export async function getWeightHistory(
    userId: number
): Promise<WeightEntry[]> {
    const db = await dbPromise;

    const rows = await db.getAllAsync<WeightRow>(
        `
        SELECT user_id, entry_date, weight_kg
        FROM weight_entries
        WHERE user_id = ?
        ORDER BY entry_date ASC
        `,
        userId
    );

    return rows.map(toWeightEntry);
}