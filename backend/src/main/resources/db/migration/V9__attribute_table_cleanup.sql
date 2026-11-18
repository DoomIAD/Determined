ALTER TABLE user_attributes ADD COLUMN weight_kg DECIMAL(5,2);
ALTER TABLE users DROP COLUMN height_cm;
ALTER TABLE users DROP COLUMN weight;
ALTER TABLE users DROP COLUMN gender;
ALTER TABLE users DROP COLUMN goal_weight;