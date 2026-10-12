ALTER TABLE workouts
    ADD COLUMN schedule_id INT NULL,
    ADD COLUMN day_of_week INT,
    ADD COLUMN start_time TIME,
    ADD COLUMN icon_id INT,
    ADD CONSTRAINT fk_workouts_schedule
        FOREIGN KEY (schedule_id)
            REFERENCES schedules (schedule_id)
            ON DELETE SET NULL;



ALTER TABLE schedules
    DROP FOREIGN KEY fk_schedules_workout,
    DROP COLUMN workout_id,
    DROP COLUMN day_of_week,
    DROP COLUMN start_time,
    MODIFY COLUMN recurrence_type INT;