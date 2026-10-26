package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserSessionRepository
        extends JpaRepository<UserSession, Long> {

    Optional<UserSession> findByTokenHash(String tokenHash);
}
