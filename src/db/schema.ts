import { dbPromise } from "./database";

export async function initializeDatabase() {
    const db = await dbPromise;

    await db.execAsync(`
        DROP TABLE IF EXISTS user_attributes;

        CREATE TABLE IF NOT EXISTS user_attributes (
            birthdate TEXT,
            gender TEXT,
            height REAL,
            neck_circumference REAL,
            waist_circumference REAL
        );
    `);

    // units = metric | imperial
    // theme = dark | light | default
    // cloud = True | False
    // watch = True | False

    // 1 | 0 for on/off in a long int
    // widgets = 000000 (workout, weight, AI, steps, ai advice)
    // nofications = 000 (workout reminders, weight checkin, and AI coach)
    await db.execAsync(`
        DROP TABLE IF EXISTS settings;

        CREATE TABLE IF NOT EXISTS settings (
            units TEXT,
            theme TEXT,

            cloud INT,
            watch INT,
            widgets INT,
            notifications INT,
        );
    `);
}