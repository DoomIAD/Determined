
CREATE TABLE user_sessions (
                               session_id BIGINT AUTO_INCREMENT PRIMARY KEY,
                               user_id INT NOT NULL,
                               token_hash CHAR(64) NOT NULL,
                               created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                               expires_at TIMESTAMP NOT NULL,
                               revoked_at TIMESTAMP NULL,

                               CONSTRAINT uq_user_sessions_token_hash UNIQUE (token_hash),

                               CONSTRAINT fk_user_sessions_user
                                   FOREIGN KEY (user_id)
                                       REFERENCES users (user_id)
                                       ON DELETE CASCADE
);

CREATE INDEX idx_user_sessions_user_id
    ON user_sessions (user_id);

CREATE INDEX idx_user_sessions_expires_at
    ON user_sessions (expires_at);
