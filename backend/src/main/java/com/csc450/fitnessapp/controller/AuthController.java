package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.dto.LoginRequest;
import com.csc450.fitnessapp.dto.LoginResponse;
import com.csc450.fitnessapp.dto.RegisterRequest;
import com.csc450.fitnessapp.dto.UserResponse;
import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.service.SessionService;
import com.csc450.fitnessapp.service.UserService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final SessionService sessionService;

    public AuthController(
            UserService userService,
            SessionService sessionService
    ) {
        this.userService = userService;
        this.sessionService = sessionService;
    }

    // Authenticate credentials and create a new session.
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @RequestBody LoginRequest request
    ) {
        return userService.authenticate(
                        request.email(),
                        request.password()
                )
                .map(user -> {
                    String token = sessionService.createSession(user);

                    return ResponseEntity.ok(
                            new LoginResponse(
                                    new UserResponse(user),
                                    token
                            )
                    );
                })
                .orElseGet(() -> ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .build());
    }

    // Register a new account.
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request
    ) {
        try {
            User newUser = userService.registerUser(request);

        // Create a new session for the newly registered user.
        String token = sessionService.createSession(newUser);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(
                        new LoginResponse(
                                    new UserResponse(newUser),
                                    token
                            )
                    );

        } catch (IllegalArgumentException exception) {
            return ResponseEntity
                    .badRequest()
                    .body(Map.of("message", exception.getMessage()));
        }
    }

    // Validate an existing session and return the current user.
    @GetMapping("/session")
    public ResponseEntity<UserResponse> getSession(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization
    ) {
        String token = extractBearerToken(authorization);

        if (token == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return sessionService.validateSession(token)
                .map(user -> ResponseEntity.ok(new UserResponse(user)))
                .orElseGet(() -> ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .build());
    }

    // Revoke the current session.
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @RequestHeader(
                    value = "Authorization",
                    required = false
            ) String authorization
    ) {
        String token = extractBearerToken(authorization);

        if (token == null || !sessionService.revokeSession(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        return ResponseEntity.noContent().build();
    }

    // Read a token from an Authorization: Bearer header.
    private String extractBearerToken(String authorization) {
        if (authorization == null ||
                !authorization.startsWith("Bearer ")) {
            return null;
        }

        String token = authorization.substring(7).trim();

        return token.isEmpty() ? null : token;
    }
}
