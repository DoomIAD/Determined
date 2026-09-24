import { dbPromise } from "./database";

export type settings = {
    units: "metric" | "imperial" | null;
    theme: "dark" | "light" | "default" | null;
    cloud: 0 | 1 | null;
    watch: 0 | 1 | null;
    widgets: number | null;
    notifcations: number | null;
};

export async function getSettings(): Promise<settings | null> {
    const db = await dbPromise;

    const settings = await db.getFirstAsync<settings>(
        "SELECT * FROM settings LIMIT 1"
    );

    return settings ?? null;
}

export async function setSettings(
    units: "metric" | "imperial",
    theme: "dark" | "light" | "default",
    cloud: 0 | 1,
    watch: 0 | 1,
    widgets: number,
    notifcations: number
): Promise<void> {
    const db = await dbPromise;

    // This app only supports one local user.
    await db.runAsync("DELETE FROM settings");

    await db.runAsync(
        `INSERT INTO settings
            (
                units,
                theme,
                cloud,
                watch,
                widgets,
                notifications
            )
            VALUES (?, ?, ?, ?, ?, ?)`,
        units,
        theme,
        cloud,
        watch,
        widgets,
        notifcations
    );
}