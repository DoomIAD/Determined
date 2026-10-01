import { dbPromise } from "./database";


export async function resetDatabase() {
    const db = await dbPromise;
    await db.execAsync(`
        PRAGMA foreign_keys = OFF;

        DROP TABLE IF EXISTS weight_entries;
        DROP TABLE IF EXISTS schedules;
        DROP TABLE IF EXISTS workout_sets;
        DROP TABLE IF EXISTS workout_exercises;
        DROP TABLE IF EXISTS exercises;
        DROP TABLE IF EXISTS workouts;
        DROP TABLE IF EXISTS settings;
        DROP TABLE IF EXISTS user_attributes;
        DROP TABLE IF EXISTS users;

        PRAGMA foreign_keys = ON;
    `);
}

export async function cloudDatabase() {
    const db = await dbPromise;
    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS exercises (
            exercise_id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            muscle_group TEXT,
            equipment TEXT,
            instructions TEXT
        );

        CREATE TABLE IF NOT EXISTS users (
            user_id INTEGER PRIMARY KEY AUTOINCREMENT, 
            email TEXT NOT NULL UNIQUE, 
            password TEXT NOT NULL, 
            display_name TEXT NOT NULL, 
            
            height_cm REAL, 
            weight REAL, 
            gender TEXT, 
            
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
    `);
}

export async function initializeDatabase() {
    const db = await dbPromise;

    await db.execAsync(`
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS user_attributes (
            user_id INTEGER PRIMARY KEY,

            birthdate TEXT,
            gender TEXT,
            height_cm REAL,
            neck_circumference REAL,
            waist_circumference REAL,
            goal_weight REAL

        );

        CREATE TABLE IF NOT EXISTS settings (
            units TEXT,
            theme TEXT,
            watch INTEGER,
            cloud INTEGER,
            widgets INTEGER,
            notifications INTEGER
        );

        CREATE TABLE IF NOT EXISTS workouts (
            workout_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            name TEXT NOT NULL,
            description TEXT,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

            FOREIGN KEY (user_id)
                REFERENCES user_attributes(user_id)
                ON DELETE CASCADE
        );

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
                REFERENCES user_attributes(user_id)
                ON DELETE CASCADE,

            FOREIGN KEY (workout_id)
                REFERENCES workouts(workout_id)
                ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS weight_entries (
            recorded_at TEXT NOT NULL DEFAULT (DATE('now')),
            user_id INTEGER NOT NULL,

            weight_kg REAL NOT NULL,

            PRIMARY KEY (user_id, recorded_at),

            FOREIGN KEY (user_id)
                REFERENCES user_attributes(user_id)
                ON DELETE CASCADE
        );
    `);
}

export async function populateDatabase() {
    const db = await dbPromise;
    await db.execAsync(`

        INSERT INTO exercises (
            name,
            muscle_group,
            equipment,
            instructions
            )
        VALUES (
            'Bench Press',
            'Chest',
            'Barbell',
            'Lie down and push the bar'
        );

        INSERT INTO exercises (
            name,
            muscle_group,
            equipment,
            instructions
        )
        VALUES (
            'Squat',
            'Legs',
            'Barbell',
            'Bend your knees and stand'
        );

        INSERT INTO users (
            email,
            password,
            display_name,
            height_cm,
            weight,
            gender
        )
        VALUES (
            'fake@example.com',
            'password',
            'FakeUser',
            170.5,
            65.0,
            'male'
        );

        INSERT INTO settings (
            units,
            theme,
            watch,
            cloud,
            widgets,
            notifications
        )
        VALUES (
            'metric',
            'light',
            1,
            1,
            11111,
            111
        );

        INSERT OR IGNORE INTO user_attributes (user_id)
            VALUES (1);

    `);

}