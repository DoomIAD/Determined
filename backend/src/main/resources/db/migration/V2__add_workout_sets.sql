CREATE TABLE workout_sets
(
    workout_set_id INT AUTO_INCREMENT PRIMARY KEY,
    workout_id     INT NOT NULL,
    exercise_id    INT NOT NULL,

    reps           INT,
    weight         DECIMAL(5, 2),
    completed_at   DATETIME NULL DEFAULT NULL,

    CONSTRAINT fk_workout_sets_workout_exercise
        FOREIGN KEY (workout_id, exercise_id)
            REFERENCES workout_exercises (workout_id, exercise_id)
            ON DELETE CASCADE
);