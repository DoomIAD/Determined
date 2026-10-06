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

// Creates mock DB for cloud exclusive tables. 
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

/* 
Creates tables for all of the local data
user_attributes & settings are exclusive to the local DB
*/
export async function initializeDatabase() {
    await cloudDatabase();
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


// Generated values to review the visuals. These are temp for testing
export async function populateDatabase() {
    const db = await dbPromise;

    await db.execAsync(`
        -- ---------------------------------------------------------
        -- Exercises
        -- ---------------------------------------------------------

        INSERT OR IGNORE INTO exercises (
            exercise_id,
            name,
            muscle_group,
            equipment,
            instructions
        )
        VALUES
        (
            1,
            'Bench Press',
            'Chest',
            'Barbell',
            'Lie down and press the bar upward'
        ),
        (
            2,
            'Squat',
            'Legs',
            'Barbell',
            'Bend your knees and stand back up'
        ),
        (
            3,
            'Deadlift',
            'Back',
            'Barbell',
            'Lift the bar from the floor while keeping your back neutral'
        ),
        (
            4,
            'Overhead Press',
            'Shoulders',
            'Barbell',
            'Press the bar overhead from shoulder height'
        ),
        (
            5,
            'Barbell Row',
            'Back',
            'Barbell',
            'Pull the bar toward your torso while maintaining a bent-over position'
        );

        -- ---------------------------------------------------------
        -- User
        -- ---------------------------------------------------------

        INSERT OR IGNORE INTO users (
            user_id,
            email,
            password,
            display_name,
            height_cm,
            weight,
            gender
        )
        VALUES (
            1,
            'fake@example.com',
            'password',
            'FakeUser',
            170.5,
            65.0,
            'male'
        );

        -- ---------------------------------------------------------
        -- User attributes
        -- ---------------------------------------------------------

        INSERT OR IGNORE INTO user_attributes (
            user_id,
            birthdate,
            gender,
            height_cm,
            neck_circumference,
            waist_circumference,
            goal_weight
        )
        VALUES (
            1,
            '2000-05-15',
            'male',
            170.5,
            38.0,
            82.0,
            62.0
        );

        -- ---------------------------------------------------------
        -- Settings
        -- ---------------------------------------------------------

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

        -- ---------------------------------------------------------
        -- Workouts
        -- ---------------------------------------------------------

        INSERT INTO workouts (
            workout_id,
            user_id,
            name,
            description
        )
        VALUES
        (
            1,
            1,
            'Push Day',
            'Chest, shoulders and triceps'
        ),
        (
            2,
            1,
            'Leg Day',
            'Squats and lower body training'
        ),
        (
            3,
            1,
            'Pull Day',
            'Back and pulling movements'
        ),
        (
            4,
            1,
            'Upper Body',
            'General upper body strength'
        );

        -- ---------------------------------------------------------
        -- Workout exercises
        -- ---------------------------------------------------------

        INSERT INTO workout_exercises (
            workout_id,
            exercise_id,
            sort_order,
            sets_target,
            reps_target
        )
        VALUES
        -- Push Day
        (1, 1, 1, 4, 8),
        (1, 4, 2, 3, 10),

        -- Leg Day
        (2, 2, 1, 4, 8),
        (2, 3, 2, 3, 8),

        -- Pull Day
        (3, 3, 1, 4, 6),
        (3, 5, 2, 4, 10),

        -- Upper Body
        (4, 1, 1, 3, 8),
        (4, 5, 2, 3, 10),
        (4, 4, 3, 3, 10);

        -- ---------------------------------------------------------
        -- Workout history
        -- ---------------------------------------------------------

        -- Push Day - 2026-09-03
        INSERT INTO workout_sets (
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        )
        VALUES
        (1, 1, 8, 50, '2026-09-03 17:30:00'),
        (1, 1, 8, 50, '2026-09-03 17:35:00'),
        (1, 1, 7, 52.5, '2026-09-03 17:40:00'),
        (1, 1, 6, 52.5, '2026-09-03 17:45:00'),

        (1, 4, 10, 30, '2026-09-03 17:55:00'),
        (1, 4, 10, 30, '2026-09-03 18:00:00'),
        (1, 4, 8, 32.5, '2026-09-03 18:05:00');

        -- Leg Day - 2026-09-06
        INSERT INTO workout_sets (
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        )
        VALUES
        (2, 2, 8, 70, '2026-09-06 17:30:00'),
        (2, 2, 8, 70, '2026-09-06 17:35:00'),
        (2, 2, 7, 75, '2026-09-06 17:40:00'),
        (2, 2, 6, 75, '2026-09-06 17:45:00'),

        (2, 3, 8, 80, '2026-09-06 17:55:00'),
        (2, 3, 8, 80, '2026-09-06 18:00:00'),
        (2, 3, 7, 85, '2026-09-06 18:05:00');

        -- Pull Day - 2026-09-10
        INSERT INTO workout_sets (
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        )
        VALUES
        (3, 3, 6, 85, '2026-09-10 17:30:00'),
        (3, 3, 6, 85, '2026-09-10 17:35:00'),
        (3, 3, 5, 90, '2026-09-10 17:40:00'),
        (3, 3, 5, 90, '2026-09-10 17:45:00'),

        (3, 5, 10, 45, '2026-09-10 17:55:00'),
        (3, 5, 10, 45, '2026-09-10 18:00:00'),
        (3, 5, 8, 50, '2026-09-10 18:05:00'),
        (3, 5, 8, 50, '2026-09-10 18:10:00');

        -- Push Day - 2026-09-14
        INSERT INTO workout_sets (
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        )
        VALUES
        (1, 1, 8, 52.5, '2026-09-14 17:30:00'),
        (1, 1, 8, 52.5, '2026-09-14 17:35:00'),
        (1, 1, 8, 52.5, '2026-09-14 17:40:00'),
        (1, 1, 7, 55, '2026-09-14 17:45:00'),

        (1, 4, 10, 30, '2026-09-14 17:55:00'),
        (1, 4, 9, 32.5, '2026-09-14 18:00:00'),
        (1, 4, 8, 32.5, '2026-09-14 18:05:00');

        -- Leg Day - 2026-09-17
        INSERT INTO workout_sets (
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        )
        VALUES
        (2, 2, 8, 75, '2026-09-17 17:30:00'),
        (2, 2, 8, 75, '2026-09-17 17:35:00'),
        (2, 2, 8, 77.5, '2026-09-17 17:40:00'),
        (2, 2, 6, 80, '2026-09-17 17:45:00'),

        (2, 3, 8, 85, '2026-09-17 17:55:00'),
        (2, 3, 7, 90, '2026-09-17 18:00:00'),
        (2, 3, 6, 90, '2026-09-17 18:05:00');

        -- Upper Body - 2026-09-21
        INSERT INTO workout_sets (
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        )
        VALUES
        (4, 1, 8, 55, '2026-09-21 17:30:00'),
        (4, 1, 8, 55, '2026-09-21 17:35:00'),
        (4, 1, 7, 57.5, '2026-09-21 17:40:00'),

        (4, 5, 10, 50, '2026-09-21 17:50:00'),
        (4, 5, 10, 50, '2026-09-21 17:55:00'),
        (4, 5, 8, 55, '2026-09-21 18:00:00'),

        (4, 4, 10, 32.5, '2026-09-21 18:10:00'),
        (4, 4, 9, 32.5, '2026-09-21 18:15:00'),
        (4, 4, 8, 35, '2026-09-21 18:20:00');

        -- Push Day - 2026-09-25
        INSERT INTO workout_sets (
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        )
        VALUES
        (1, 1, 8, 55, '2026-09-25 17:30:00'),
        (1, 1, 8, 55, '2026-09-25 17:35:00'),
        (1, 1, 8, 57.5, '2026-09-25 17:40:00'),
        (1, 1, 6, 60, '2026-09-25 17:45:00'),

        (1, 4, 10, 32.5, '2026-09-25 17:55:00'),
        (1, 4, 10, 32.5, '2026-09-25 18:00:00'),
        (1, 4, 8, 35, '2026-09-25 18:05:00');

        -- Pull Day - 2026-09-29
        INSERT INTO workout_sets (
            workout_id,
            exercise_id,
            reps,
            weight,
            completed_at
        )
        VALUES
        (3, 3, 6, 90, '2026-09-29 17:30:00'),
        (3, 3, 6, 90, '2026-09-29 17:35:00'),
        (3, 3, 5, 95, '2026-09-29 17:40:00'),
        (3, 3, 5, 95, '2026-09-29 17:45:00'),

        (3, 5, 10, 50, '2026-09-29 17:55:00'),
        (3, 5, 10, 50, '2026-09-29 18:00:00'),
        (3, 5, 9, 55, '2026-09-29 18:05:00'),
        (3, 5, 8, 55, '2026-09-29 18:10:00');

        -- ---------------------------------------------------------
        -- Weight history
        -- ---------------------------------------------------------

        INSERT INTO weight_entries (
            recorded_at,
            user_id,
            weight_kg
        )
        VALUES
        ('2026-09-01', 1, 68.4),
        ('2026-09-02', 1, 68.2),
        ('2026-09-03', 1, 68.1),
        ('2026-09-04', 1, 68.0),
        ('2026-09-06', 1, 67.8),
        ('2026-09-07', 1, 67.9),
        ('2026-09-09', 1, 67.6),
        ('2026-09-10', 1, 67.5),
        ('2026-09-12', 1, 67.3),
        ('2026-09-14', 1, 67.2),
        ('2026-09-15', 1, 67.1),
        ('2026-09-17', 1, 66.9),
        ('2026-09-19', 1, 66.8),
        ('2026-09-21', 1, 66.7),
        ('2026-09-23', 1, 66.5),
        ('2026-09-25', 1, 66.4),
        ('2026-09-27', 1, 66.2),
        ('2026-09-29', 1, 66.1),
        ('2026-10-01', 1, 65.9),
        ('2026-10-02', 1, 65.8);

        -- ---------------------------------------------------------
        -- Schedule
        -- ---------------------------------------------------------

        INSERT INTO schedules (
            user_id,
            workout_id,
            name,
            recurrence_type,
            day_of_week,
            start_time,
            is_active
        )
        VALUES
        (
            1,
            1,
            'Monday Push',
            'weekly',
            'Monday',
            '17:30',
            1
        ),
        (
            1,
            2,
            'Wednesday Legs',
            'weekly',
            'Wednesday',
            '17:30',
            1
        ),
        (
            1,
            3,
            'Friday Pull',
            'weekly',
            'Friday',
            '17:30',
            1
        );
    `);
}