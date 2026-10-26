package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.model.UserSession;
import com.csc450.fitnessapp.repository.UserSessionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

@Service
public class SessionService {

    private static final int TOKEN_BYTES = 32;
    private static final int SESSION_DAYS = 7;

    private final SecureRandom secureRandom = new SecureRandom();
    private final UserSessionRepository sessionRepository;

    public SessionService(UserSessionRepository sessionRepository) {
        this.sessionRepository = sessionRepository;
    }

    // Generate a random token, save its hash, and return the original token.
    public String createSession(User user) {
        byte[] randomBytes = new byte[TOKEN_BYTES];
        secureRandom.nextBytes(randomBytes);

        String token = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);

        String tokenHash = hashToken(token);

        UserSession session = new UserSession(
                user,
                tokenHash,
                LocalDateTime.now().plusDays(SESSION_DAYS)
        );

        sessionRepository.save(session);

        return token;
    }

    // Look up a session and confirm it has not expired or been revoked.
    @Transactional(readOnly = true)
    public Optional<User> validateSession(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }

        return sessionRepository.findByTokenHash(hashToken(token))
                .filter(UserSession::isActive)
                .map(UserSession::getUser);
    }

    // Revoke the session so its token cannot be used again.
    @Transactional
    public boolean revokeSession(String token) {
        if (token == null || token.isBlank()) {
            return false;
        }

        Optional<UserSession> session =
                sessionRepository.findByTokenHash(hashToken(token));

        if (session.isEmpty() || !session.get().isActive()) {
            return false;
        }

        session.get().revoke();
        return true;
    }

    // Store only a hash of the token in MySQL.
    private String hashToken(String token) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    token.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException exception) {
            throw new IllegalStateException(
                    "SHA-256 hashing is unavailable.",
                    exception
            );
        }
    }
}
