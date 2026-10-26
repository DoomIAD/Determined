import { dbPromise } from "./database";

export type settings = {
    units: "metric" | "imperial" | null;
    theme: "dark" | "light" | "default" | null;
    cloud: 0 | 1 | null;
    watch: 0 | 1 | null;
    widgets: number | null;
    notifications: number | null;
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
    notifications: number
): Promise<void> {
    const db = await dbPromise;

    // This app only supports one local user.
    await db.runAsync("DELETE FROM settings");

    await db.runAsync(
        `INSERT INTO settings
            (
                units,
                theme,
                watch,
                cloud,
                widgets,
                notifications
            )
            VALUES (?, ?, ?, ?, ?, ?)`,
        units,
        theme,
        watch,
        cloud,
        widgets,
        notifications
    );
}

export async function updateSettingsBasic(
    units: "metric" | "imperial",
    theme: "dark" | "light" | "default",
    watch: 0 | 1,
    cloud: 0 | 1,
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `UPDATE settings
         SET
            units = ?,
            theme = ?,
            watch = ?,
            cloud = ?`,
        units,
        theme,
        watch,
        cloud
    );
}

export async function updateSettingsWidgets(
    widgets: number
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `UPDATE settings
         SET
            widgets = ?`,
        widgets,
    );
}

export async function updateSettingsNotifications(
    notifications: number
): Promise<void> {
    const db = await dbPromise;

    await db.runAsync(
        `UPDATE settings
         SET
            notifications = ?`,
        notifications,
    );
}

export async function getUnits(): Promise<"metric" | "imperial" | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{ units: "metric" | "imperial" | null }>(
        "SELECT units FROM settings LIMIT 1"
    );

    return row?.units ?? null;
}

export async function updateSettingsUnits(
  units: "metric" | "imperial",
): Promise<void> {
  const db = await dbPromise;

  const result = await db.runAsync(
    `UPDATE settings SET units = ?`,
    units
  );

  if (result.changes === 0) {
    await db.runAsync(
      `INSERT INTO settings (units, theme, watch, cloud, widgets, notifications)
       VALUES (?, 'light', 1, 1, 11111, 111)`,
      units
    );
  }
}

export async function getTheme(): Promise<"dark" | "light" | "default" | null> {
    const db = await dbPromise;

    const row = await db.getFirstAsync<{ theme: "dark" | "light" | "default" | null }>(
        "SELECT theme FROM settings LIMIT 1"
    );

    return row?.theme ?? null;
}


export async function updateTheme(
  theme: "dark" | "light" | "default"
): Promise<void> {
  const db = await dbPromise;

  const result = await db.runAsync(
    `UPDATE settings SET theme = ?`,
    theme
  );

  if (result.changes === 0) {
    await db.runAsync(
      `INSERT INTO settings (units, theme, watch, cloud, widgets, notifications)
       VALUES ('imperial', ?, 1, 1, 11111, 111)`,
      theme
    );
  }
}