import { dbPromise } from "./database";

export type Units = "metric" | "imperial";
export type Theme = "dark" | "light" | "default";
export type Flag = 0 | 1;

// The columns are NOT NULL with defaults in the schema, so none of these can be null.
export type settings = {
    units: Units;
    theme: Theme;
    watch: Flag;
    notifications: number;
};

// The settings table holds exactly one row, enforced by CHECK (id = 1).
// Every write below is an upsert on that row. If the row is ever missing it is
// created with the schema defaults, so no separate "insert if nothing changed"
// fallback is needed.

export async function getSettings(): Promise<settings | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<settings>(
        `SELECT units, theme, watch, notifications
         FROM settings
         WHERE id = 1`
    );

    return row ?? null;
}

export async function setSettings(
    units: Units,
    theme: Theme,
    watch: Flag,
    notifications: number
): Promise<void> {
    const db = await dbPromise;

    // This app only supports one local user, so we upsert the single row
    // instead of deleting and re-inserting it.
    await db.runAsync(
        `INSERT INTO settings (id, units, theme, watch, notifications)
         VALUES (1, ?, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
            units = excluded.units,
            theme = excluded.theme,
            watch = excluded.watch,
            notifications = excluded.notifications`,
        units,
        theme,
        watch,
        notifications
    );
}

export async function updateSettingsBasic(
    units: Units,
    theme: Theme,
    watch: Flag
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `INSERT INTO settings (id, units, theme, watch)
         VALUES (1, ?, ?, ?)
         ON CONFLICT(id) DO UPDATE SET
            units = excluded.units,
            theme = excluded.theme,
            watch = excluded.watch`,
        units,
        theme,
        watch
    );
}

export async function updateSettingsNotifications(
    notifications: number
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `INSERT INTO settings (id, notifications)
         VALUES (1, ?)
         ON CONFLICT(id) DO UPDATE SET notifications = excluded.notifications`,
        notifications
    );
}

export async function getUnits(): Promise<Units | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{ units: Units }>(
        "SELECT units FROM settings WHERE id = 1"
    );

    return row?.units ?? null;
}

export async function updateSettingsUnits(units: Units): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `INSERT INTO settings (id, units)
         VALUES (1, ?)
         ON CONFLICT(id) DO UPDATE SET units = excluded.units`,
        units
    );
}

export async function getTheme(): Promise<Theme | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{ theme: Theme }>(
        "SELECT theme FROM settings WHERE id = 1"
    );

    return row?.theme ?? null;
}

export async function updateTheme(theme: Theme): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `INSERT INTO settings (id, theme)
         VALUES (1, ?)
         ON CONFLICT(id) DO UPDATE SET theme = excluded.theme`,
        theme
    );
}