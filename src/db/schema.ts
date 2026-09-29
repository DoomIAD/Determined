import weight from "expo-symbols/androidWeights/bold";
import { dbPromise } from "./database";

export async function initializeDatabase() {
    const db = await dbPromise;

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT,

            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            display_name TEXT NOT NULL,

            height_cm REAL,
            weight REAL,
            gender TEXT,
            goal_weight REAL,

            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );

        INSERT INTO users (
            email,
            password,
            display_name,
            height_cm,
            weight,
            gender,
            goal_weight
        ) VALUES (
            'fake@email.com',
            'password',
            'Fake Guy',
            180.00,
            70.00,
            'male',
            60.00
        );
    `);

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
    // cloud = 0 | 1
    // watch = 0 | 1

    // 1 | 0 for on/off in a long int
    // widgets = 00000 (workout, weight, AI, steps, ai advice)
    // nofications = 000 (workout reminders, weight checkin, and AI coach)
    await db.execAsync(`
        DROP TABLE IF EXISTS settings;

        CREATE TABLE IF NOT EXISTS settings (
            units TEXT,
            theme TEXT,
            watch INT,
            cloud INT,
            widgets INT,
            notifications
        );
    `);

    // Tables taken from backend, but converted for SQLite

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS workouts (
            workout_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
    `);

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS exercises (
            exercise_id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            muscle_group TEXT,
            equipment TEXT,
            instructions TEXT
        );
    `);

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS workout_exercises (
            workout_id INTEGER NOT NULL,
            exercise_id INTEGER NOT NULL,
            sort_order INTEGER,
            sets_target INTEGER,
            reps_target INTEGER,

            PRIMARY KEY (workout_id, exercise_id),

            FOREIGN KEY (workout_id)
                REFERENCES workouts(workout_id)
                ON DELETE CASCADE,

            FOREIGN KEY (exercise_id)
                REFERENCES exercises(exercise_id)
                ON DELETE CASCADE
        );
    `);

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS workout_sets (
            workout_set_id INTEGER PRIMARY KEY AUTOINCREMENT,
            workout_id INTEGER NOT NULL,
            exercise_id INTEGER NOT NULL,
            reps INTEGER,
            weight REAL,
            completed_at TEXT,

            FOREIGN KEY (workout_id, exercise_id)
                REFERENCES workout_exercises(workout_id, exercise_id)
                ON DELETE CASCADE
        );
    `);

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS schedules (
            schedule_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            workout_id INTEGER NOT NULL,

            name TEXT NOT NULL,
            recurrence_type TEXT,
            day_of_week TEXT,
            start_time TEXT,
            is_active INTEGER NOT NULL DEFAULT 1,

            FOREIGN KEY (user_id)
                REFERENCES users(user_id)
                ON DELETE CASCADE,

            FOREIGN KEY (workout_id)
                REFERENCES workouts(workout_id)
                ON DELETE CASCADE
        );
    `);

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS weight_entries (
            weight_entry_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,

            recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            weight_kg REAL NOT NULL,
            body_fat_percent REAL,
            notes TEXT,

            FOREIGN KEY (user_id)
                REFERENCES users(user_id)
                ON DELETE CASCADE
        );
    `);

    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS weight_entries (
            weight_entry_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,

            recorded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            weight_kg REAL NOT NULL,
            body_fat_percent REAL,
            notes TEXT,

            FOREIGN KEY (user_id)
                REFERENCES users(user_id)
                ON DELETE CASCADE
        );
    `);
}

CREATE TABLE users
(
    user_id      INT AUTO_INCREMENT PRIMARY KEY,

    email        VARCHAR(255) NOT NULL,
    password     VARCHAR(255) NOT NULL,
    display_name VARCHAR(120) NOT NULL,

    height_cm    DECIMAL(5, 2),
    weight       DECIMAL(6, 2),
    gender       VARCHAR(20),
    goal_weight  DECIMAL(6, 2),

    created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_users_email UNIQUE (email)
);