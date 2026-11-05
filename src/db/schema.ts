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
            goal_weight REAL,

            synced INTEGER DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS settings (
            units TEXT,
            theme TEXT,
            watch INTEGER,
            cloud INTEGER,
            widgets INTEGER,
            notifications INTEGER
        );

        CREATE TABLE IF NOT EXISTS schedules (
            schedule_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,

            name TEXT NOT NULL,
            recurrence_type INTEGER,
            is_active BOOLEAN DEFAULT 1,

            synced INTEGER DEFAULT 0,

            FOREIGN KEY (user_id)
                REFERENCES user_attributes(user_id)
                ON DELETE CASCADE
                ON UPDATE CASCADE
        );

        CREATE TABLE IF NOT EXISTS exercises (
            exercise_id INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            force TEXT,
            level TEXT,
            mechanic TEXT,
            equipment TEXT,
            category TEXT,
            met_value REAL,
            primary_muscles TEXT,   
            secondary_muscles TEXT, 
            instructions TEXT,      
            images TEXT             
        );

        CREATE TABLE IF NOT EXISTS workouts (
            workout_id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            schedule_id INTEGER,
            
            name TEXT NOT NULL,
            description TEXT,

            day_of_week INTEGER,
            start_time TEXT,
            estimated_time INTEGER,
            icon_id INTEGER,

            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

            synced INTEGER DEFAULT 0,

            FOREIGN KEY (user_id)
                REFERENCES user_attributes(user_id)
                ON DELETE CASCADE
                ON UPDATE CASCADE,

            FOREIGN KEY (schedule_id)
                REFERENCES schedules(schedule_id)
                ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS workout_exercises (
            workout_id INTEGER NOT NULL,
            exercise_id INTEGER NOT NULL,
            sort_order INTEGER,
            sets_target INTEGER,
            reps_target INTEGER,

            synced INTEGER DEFAULT 0,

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

            synced INTEGER DEFAULT 0,

            FOREIGN KEY (workout_id, exercise_id)
                REFERENCES workout_exercises(workout_id, exercise_id)
                ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS weight_entries (
            entry_date TEXT NOT NULL DEFAULT (DATE('now')),
            user_id INTEGER NOT NULL,

            weight_kg REAL NOT NULL,

            synced INTEGER DEFAULT 0,

            PRIMARY KEY (user_id, entry_date),
            
            FOREIGN KEY (user_id)
                REFERENCES user_attributes(user_id)
                ON DELETE CASCADE
                ON UPDATE CASCADE
        );
    `);
}

export async function initializeDatabase2() {
  try {
    const db = await dbPromise;

    console.log("Starting database reset and initialization...");

    // 1. Drop tables in correct reverse-dependency order
    await db.execAsync(`
      PRAGMA foreign_keys = OFF;
      DROP TABLE IF EXISTS weight_entries;
      DROP TABLE IF EXISTS workout_sets;
      DROP TABLE IF EXISTS workout_exercises;
      DROP TABLE IF EXISTS workouts;
      DROP TABLE IF EXISTS schedules;
      DROP TABLE IF EXISTS exercises;
      DROP TABLE IF EXISTS settings;
      DROP TABLE IF EXISTS user_attributes;
      DROP TABLE IF EXISTS users;
      PRAGMA foreign_keys = ON;
    `);

    // 2. Create tables individually so you see the exact failure if one breaks
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS user_attributes (
          user_id INTEGER PRIMARY KEY,
          birthdate TEXT,
          gender TEXT,
          height_cm REAL,
          neck_circumference REAL,
          waist_circumference REAL,
          goal_weight REAL,
          synced INTEGER DEFAULT 0
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS settings (
          units TEXT,
          theme TEXT,
          watch INTEGER,
          cloud INTEGER,
          widgets INTEGER,
          notifications INTEGER
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS schedules (
          schedule_id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          name TEXT NOT NULL,
          recurrence_type INTEGER,
          is_active BOOLEAN DEFAULT 1,
          synced INTEGER DEFAULT 0,
          FOREIGN KEY (user_id) REFERENCES user_attributes(user_id) ON DELETE CASCADE ON UPDATE CASCADE
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS exercises (
          exercise_id INTEGER PRIMARY KEY,
          name TEXT NOT NULL,
          force TEXT,
          level TEXT,
          mechanic TEXT,
          equipment TEXT,
          category TEXT,
          met_value REAL,
          primary_muscles TEXT,   
          secondary_muscles TEXT, 
          instructions TEXT,      
          images TEXT             
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS workouts (
          workout_id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          schedule_id INTEGER,
          name TEXT NOT NULL,
          description TEXT,
          day_of_week INTEGER,
          start_time TEXT,
          estimated_time INTEGER,
          icon_id INTEGER,
          created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
          synced INTEGER DEFAULT 0,
          FOREIGN KEY (user_id) REFERENCES user_attributes(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
          FOREIGN KEY (schedule_id) REFERENCES schedules(schedule_id) ON DELETE SET NULL
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS workout_exercises (
          workout_id INTEGER NOT NULL,
            exercise_id INTEGER NOT NULL,
            sort_order INTEGER,
            sets_target INTEGER,
            reps_target INTEGER,
            synced INTEGER DEFAULT 0,
            PRIMARY KEY (workout_id, exercise_id),
            FOREIGN KEY (workout_id) REFERENCES workouts(workout_id) ON DELETE CASCADE,
            FOREIGN KEY (exercise_id) REFERENCES exercises(exercise_id) ON DELETE CASCADE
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
          synced INTEGER DEFAULT 0,
          FOREIGN KEY (workout_id, exercise_id) REFERENCES workout_exercises(workout_id, exercise_id) ON DELETE CASCADE
      );
    `);

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS weight_entries (
          entry_date TEXT NOT NULL DEFAULT (DATE('now')),
          user_id INTEGER NOT NULL,
          weight_kg REAL NOT NULL,
          synced INTEGER DEFAULT 0,
          PRIMARY KEY (user_id, entry_date),
          FOREIGN KEY (user_id) REFERENCES user_attributes(user_id) ON DELETE CASCADE ON UPDATE CASCADE
      );
    `);

    console.log("Database initialized successfully!");
  } catch (error) {
    console.error("CRITICAL DB INITIALIZATION ERROR:", error);
  }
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
            'imperial',
            'light',
            1,
            1,
            11111,
            111
        );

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
        -- Test Schedule
        -- ---------------------------------------------------------

        INSERT INTO schedules (
            user_id,
            name,
            recurrence_type,
            is_active
        )
        VALUES
            (1, 'The Best Workouts', 0, 1),
            (1, 'Weekly Fitness', 0, 0),
            (1, 'Daily Workout Plan', 1, 0),
            (1, 'Weekend Training', 0, 0),
            (1, 'Strength Training', 1, 0);

        -- ---------------------------------------------------------
        -- Test Workouts
        -- ---------------------------------------------------------

        INSERT INTO workouts (
            user_id,
            schedule_id,
            name,
            description,
            day_of_week,
            start_time,
            estimated_time,
            icon_id
        )
        VALUES
        (
            1,
            (
                SELECT schedule_id
                FROM schedules
                WHERE user_id = 1
                  AND name = 'The Best Workouts'
                  AND is_active = 1
                ORDER BY schedule_id DESC
                LIMIT 1
            ),
            'Morning Cycling',
            'Easy cycling session',
            1,
            '07:00',
            45,
            1
        ),
        (
            1,
            (
                SELECT schedule_id
                FROM schedules
                WHERE user_id = 1
                  AND name = 'The Best Workouts'
                  AND is_active = 1
                ORDER BY schedule_id DESC
                LIMIT 1
            ),
            'Upper Body',
            'Chest, shoulders, and arms',
            3,
            '18:00',
            60,
            2
        ),
        (
            1,
            (
                SELECT schedule_id
                FROM schedules
                WHERE user_id = 1
                  AND name = 'The Best Workouts'
                  AND is_active = 1
                ORDER BY schedule_id DESC
                LIMIT 1
            ),
            'Evening Walk',
            'Light recovery walk',
            5,
            '19:00',
            30,
            3
        ),
        (
            1,
            (
                SELECT schedule_id
                FROM schedules
                WHERE user_id = 1
                  AND name = 'The Best Workouts'
                  AND is_active = 1
                ORDER BY schedule_id DESC
                LIMIT 1
            ),
            'Back and Shoulders',
            'Back and shoulders strength session',
            2,
            '10:00',
            25,
            2
        );


        -- ---------------------------------------------------------
        -- Test Schedule
        -- ---------------------------------------------------------
        INSERT INTO workout_exercises (workout_id, exercise_id, sort_order, sets_target, reps_target)
        VALUES 
            (2, 1, 1, 1, 1),
            (2, 3, 2, 0, 0),
            (2, 4,  3, 0, 0),
            (2, 5, 4, 0, 0);



        -- ---------------------------------------------------------
        -- Test Schedule
        -- ---------------------------------------------------------
            INSERT INTO workout_sets (workout_id, exercise_id, reps, weight, completed_at)
        VALUES 
        -- Bench Press
        (2, 1, 8, 225.0, '2026-10-21 08:35:00'),
        (2, 1, 8, 225.0, '2026-10-21 08:38:00'),
        (2, 1, 6, 235.0, '2026-10-21 08:41:00');

    `);
}