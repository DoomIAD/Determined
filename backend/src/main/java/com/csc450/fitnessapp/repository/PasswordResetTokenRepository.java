package com.csc450.fitnessapp.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.csc450.fitnessapp.model.PasswordResetToken;

public interface PasswordResetTokenRepository
        extends JpaRepository<PasswordResetToken, Long> {

    void deleteByEmail(String email);

    Optional<PasswordResetToken> findByEmail(String email);
}