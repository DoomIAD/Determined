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
}