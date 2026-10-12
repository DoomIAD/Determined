-- Delte old table
DELETE FROM exercises;

-- change column types
ALTER TABLE exercises DROP COLUMN muscle_group;

ALTER TABLE exercises 
    MODIFY COLUMN instructions JSON;

-- add new columns
ALTER TABLE exercises 
    ADD COLUMN primary_muscles JSON,
    ADD COLUMN `force` VARCHAR(20),
    ADD COLUMN level VARCHAR(20),
    ADD COLUMN mechanic VARCHAR(50),
    ADD COLUMN category VARCHAR(255),
    ADD COLUMN met_value DECIMAL(3, 1) DEFAULT 5.0,
    ADD COLUMN secondary_muscles JSON,
    ADD COLUMN images JSON;
