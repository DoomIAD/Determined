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

CREATE TABLE workouts
(
    workout_id  INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT          NOT NULL,

    name        VARCHAR(150) NOT NULL,
    description TEXT,

    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_workouts_user
        FOREIGN KEY (user_id)
            REFERENCES users (user_id)
            ON DELETE CASCADE
);

CREATE TABLE exercises
(
    exercise_id  INT AUTO_INCREMENT PRIMARY KEY,

    name         VARCHAR(150) NOT NULL,
    muscle_group VARCHAR(80),
    equipment    VARCHAR(80),
    instructions TEXT
);

CREATE TABLE workout_exercises
(
    workout_id  INT NOT NULL,
    exercise_id INT NOT NULL,

    sort_order  INT,
    sets_target INT,
    reps_target INT,

    PRIMARY KEY (workout_id, exercise_id),

    CONSTRAINT fk_workout_exercises_workout
        FOREIGN KEY (workout_id)
            REFERENCES workouts (workout_id)
            ON DELETE CASCADE,

    CONSTRAINT fk_workout_exercises_exercise
        FOREIGN KEY (exercise_id)
            REFERENCES exercises (exercise_id)
            ON DELETE CASCADE
);

CREATE TABLE schedules
(
    schedule_id     INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT          NOT NULL,
    workout_id      INT          NOT NULL,

    name            VARCHAR(150) NOT NULL,
    recurrence_type VARCHAR(30),
    day_of_week     VARCHAR(20),
    start_time      TIME,
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,

    CONSTRAINT fk_schedules_user
        FOREIGN KEY (user_id)
            REFERENCES users (user_id)
            ON DELETE CASCADE,

    CONSTRAINT fk_schedules_workout
        FOREIGN KEY (workout_id)
            REFERENCES workouts (workout_id)
            ON DELETE CASCADE
);

CREATE TABLE weight_entries
(
    weight_entry_id  INT AUTO_INCREMENT PRIMARY KEY,
    user_id          INT           NOT NULL,

    recorded_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    weight_kg        DECIMAL(6, 2) NOT NULL,
    body_fat_percent DECIMAL(5, 2),
    notes            VARCHAR(255),

    CONSTRAINT fk_weight_entries_user
        FOREIGN KEY (user_id)
            REFERENCES users (user_id)
            ON DELETE CASCADE
);