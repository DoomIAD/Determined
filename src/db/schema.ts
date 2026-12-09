import { dbPromise } from "./database";

// Wipes all of the tables on app startup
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

// Creates the database
// dbPromise is assumed to be defined elsewhere in your project, as before.

// Creates the database
export async function initializeDatabase() {
    const db = await dbPromise;
    await db.execAsync(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        -- Conventions:
        --   * All timestamps are ISO 8601 TEXT (UTC).
        --   * All weights are stored in kg and all lengths in cm. Convert in the UI based on settings.units.
        --   * Booleans are INTEGER 0/1 (SQLite has no real BOOLEAN type).
        --   * synced = 0 means "has local changes not yet pushed to the server".

        CREATE TABLE IF NOT EXISTS user_attributes (
            user_id INTEGER PRIMARY KEY,

            birthdate TEXT,                         -- 'YYYY-MM-DD'
            gender TEXT CHECK (gender IN ('male', 'female', 'other')),
            height_cm REAL CHECK (height_cm > 0),
            weight_kg REAL CHECK (weight_kg > 0),
            neck_circumference_cm REAL CHECK (neck_circumference_cm > 0),
            waist_circumference_cm REAL CHECK (waist_circumference_cm > 0),
            goal_weight_kg REAL CHECK (goal_weight_kg > 0),

            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            synced INTEGER NOT NULL DEFAULT 1 CHECK (synced IN (0, 1))
        );

        CREATE TABLE IF NOT EXISTS exercises (
            exercise_id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            force TEXT,
            level TEXT,
            mechanic TEXT,
            equipment TEXT,
            category TEXT,
            met_value REAL CHECK (met_value IS NULL OR met_value > 0),
            primary_muscles TEXT CHECK (primary_muscles IS NULL OR json_valid(primary_muscles)),     -- JSON array
            secondary_muscles TEXT CHECK (secondary_muscles IS NULL OR json_valid(secondary_muscles)), -- JSON array
            instructions TEXT CHECK (instructions IS NULL OR json_valid(instructions)),               -- JSON array
            images TEXT CHECK (images IS NULL OR json_valid(images))                                  -- JSON array
        );

        CREATE INDEX IF NOT EXISTS idx_exercises_name ON exercises(name COLLATE NOCASE);
        CREATE INDEX IF NOT EXISTS idx_exercises_category ON exercises(category);

        -- Single-row table, enforced by the CHECK on id.
        CREATE TABLE IF NOT EXISTS settings (
            id INTEGER PRIMARY KEY CHECK (id = 1),
            units TEXT NOT NULL DEFAULT 'imperial' CHECK (units IN ('imperial', 'metric')),
            theme TEXT NOT NULL DEFAULT 'default',
            watch INTEGER NOT NULL DEFAULT 1 CHECK (watch IN (0, 1)),
            notifications INTEGER NOT NULL DEFAULT 111  -- bitmask, same meaning as before
        );

        INSERT OR IGNORE INTO settings (id) VALUES (1);

        -- A workout is a reusable template/plan.
        CREATE TABLE IF NOT EXISTS workouts (
            workout_id INTEGER PRIMARY KEY AUTOINCREMENT,

            name TEXT NOT NULL,
            description TEXT,

            day_of_week INTEGER CHECK (day_of_week BETWEEN 0 AND 6),  -- 0 = Sunday
            start_time TEXT,                                           -- 'HH:MM'
            estimated_time INTEGER CHECK (estimated_time > 0),         -- minutes
            icon_id INTEGER,

            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

            synced INTEGER NOT NULL DEFAULT 1 CHECK (synced IN (0, 1)),
            is_deleted INTEGER NOT NULL DEFAULT 0 CHECK (is_deleted IN (0, 1))
        );

        CREATE INDEX IF NOT EXISTS idx_workouts_day
            ON workouts(day_of_week) WHERE is_deleted = 0;

        -- Keep updated_at fresh automatically (the WHEN clause stops recursion).
        CREATE TRIGGER IF NOT EXISTS trg_workouts_updated_at
        AFTER UPDATE ON workouts
        FOR EACH ROW
        WHEN NEW.updated_at = OLD.updated_at
        BEGIN
            UPDATE workouts
            SET updated_at = CURRENT_TIMESTAMP
            WHERE workout_id = NEW.workout_id;
        END;

        -- Which exercises are in a workout template, and the targets for each.
        CREATE TABLE IF NOT EXISTS workout_exercises (
            workout_id INTEGER NOT NULL,
            exercise_id INTEGER NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            sets_target INTEGER CHECK (sets_target > 0),
            reps_target INTEGER CHECK (reps_target > 0),

            synced INTEGER NOT NULL DEFAULT 1 CHECK (synced IN (0, 1)),
            is_deleted INTEGER NOT NULL DEFAULT 0 CHECK (is_deleted IN (0, 1)),

            PRIMARY KEY (workout_id, exercise_id),

            FOREIGN KEY (workout_id)
                REFERENCES workouts(workout_id)
                ON DELETE CASCADE,

            FOREIGN KEY (exercise_id)
                REFERENCES exercises(exercise_id)
                ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_workout_exercises_exercise
            ON workout_exercises(exercise_id);

        -- One row each time the user actually performs a workout.
        -- workout_id is SET NULL on delete so history survives if the template is removed.
        CREATE TABLE IF NOT EXISTS workout_sessions (
            session_id INTEGER PRIMARY KEY AUTOINCREMENT,
            workout_id INTEGER,
            started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            ended_at TEXT,
            synced INTEGER NOT NULL DEFAULT 1 CHECK (synced IN (0, 1)),

            FOREIGN KEY (workout_id)
                REFERENCES workouts(workout_id)
                ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_sessions_workout_started
            ON workout_sessions(workout_id, started_at);

        -- Logged sets belong to a session and point at the exercise directly
        -- (not at the template), so editing a template never wipes history.
        CREATE TABLE IF NOT EXISTS workout_sets (
            workout_set_id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id INTEGER NOT NULL,
            exercise_id INTEGER NOT NULL,
            set_number INTEGER NOT NULL CHECK (set_number > 0),
            reps INTEGER CHECK (reps >= 0),
            weight_kg REAL CHECK (weight_kg >= 0),
            completed_at TEXT,

            synced INTEGER NOT NULL DEFAULT 1 CHECK (synced IN (0, 1)),

            UNIQUE (session_id, exercise_id, set_number),

            FOREIGN KEY (session_id)
                REFERENCES workout_sessions(session_id)
                ON DELETE CASCADE,

            FOREIGN KEY (exercise_id)
                REFERENCES exercises(exercise_id)
                ON DELETE RESTRICT
        );

        -- Supports "history / personal record for exercise X" queries.
        CREATE INDEX IF NOT EXISTS idx_workout_sets_exercise_completed
            ON workout_sets(exercise_id, completed_at);

        CREATE TABLE IF NOT EXISTS weight_entries (
            user_id INTEGER NOT NULL,
            entry_date TEXT NOT NULL DEFAULT (DATE('now', 'localtime')),  -- 'YYYY-MM-DD'

            weight_kg REAL NOT NULL CHECK (weight_kg > 0),

            synced INTEGER NOT NULL DEFAULT 1 CHECK (synced IN (0, 1)),

            PRIMARY KEY (user_id, entry_date),

            FOREIGN KEY (user_id)
                REFERENCES user_attributes(user_id)
                ON DELETE CASCADE
                ON UPDATE CASCADE
        ) WITHOUT ROWID;
    `);
}