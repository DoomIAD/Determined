DROP TABLE IF EXISTS weight_entries;

CREATE TABLE IF NOT EXISTS weight_entries (
    entry_date DATE NOT NULL,
    user_id INT NOT NULL,
    weight_kg DECIMAL(5, 2) NOT NULL,
    PRIMARY KEY (entry_date, user_id),
    CONSTRAINT fk_weight_entries_user 
        FOREIGN KEY (user_id) REFERENCES users(user_id) 
        ON DELETE CASCADE
);