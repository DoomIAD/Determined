package com.csc450.fitnessapp.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.csc450.fitnessapp.model.PasswordResetToken;
import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.repository.PasswordResetTokenRepository;
import com.csc450.fitnessapp.repository.UserRepository;

@Service
public class PasswordResetService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetTokenRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            EmailService emailService) {

        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    // STEP 1: Request a password reset code
    public void requestReset(String email) {

        Optional<User> user =
                userRepository.findByEmail(email);

        // Don't reveal whether an account exists
        if (user.isEmpty()) {
            return;
        }

        // Generate a random six-digit code
        String code = String.format(
                "%06d",
                secureRandom.nextInt(1000000)
        );

        // Delete any previous reset codes
        tokenRepository.deleteByEmail(email);

        // Create a new reset token
        PasswordResetToken token =
                new PasswordResetToken();

        token.setEmail(email);

        // Store hashed code
        token.setCodeHash(
                passwordEncoder.encode(code)
        );

        // Code expires in 10 minutes
        token.setExpiresAt(
                LocalDateTime.now().plusMinutes(10)
        );

        token.setAttempts(0);

        // Save token
        tokenRepository.save(token);

        // Email the verification code
        emailService.sendPasswordResetCode(
                email,
                code
        );
    }

    // STEP 2: Verify code and reset password
    public void resetPassword(
            String email,
            String code,
            String newPassword) {

        // Find reset token
        PasswordResetToken token =
                tokenRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Invalid code")
                );

        // Check expiration
        if (token.getExpiresAt().isBefore(
                LocalDateTime.now())) {

            tokenRepository.delete(token);

            throw new RuntimeException("Code expired");
        }

        // Check maximum attempts
        if (token.getAttempts() >= 5) {

            throw new RuntimeException(
                    "Too many attempts. Request a new code."
            );
        }

        // Verify code
        if (!passwordEncoder.matches(
                code,
                token.getCodeHash())) {

            token.setAttempts(
                    token.getAttempts() + 1
            );

            tokenRepository.saveAndFlush(token);

            throw new RuntimeException("Invalid code");
        }

        // Find user
        User user = userRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found")
                );

        // Hash and update password
        user.setPassword(
                passwordEncoder.encode(newPassword)
        );

        userRepository.save(user);

        // Delete reset token so it cannot be reused
        tokenRepository.delete(token);
    }
}