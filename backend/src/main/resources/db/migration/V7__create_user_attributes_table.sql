CREATE TABLE IF NOT EXISTS user_attributes (
    user_id INT PRIMARY KEY,
    birthdate DATE,
    gender VARCHAR(20),
    height_cm DECIMAL(5,2),
    neck_circumference DECIMAL(5,2),
    waist_circumference DECIMAL(5,2),
    goal_weight DECIMAL(6,2),
    
    CONSTRAINT fk_user_attributes_user 
        FOREIGN KEY (user_id) 
        REFERENCES users(user_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
);