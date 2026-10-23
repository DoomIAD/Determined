package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.dto.LoginRequest;
import com.csc450.fitnessapp.dto.UserResponse;
import com.csc450.fitnessapp.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.csc450.fitnessapp.dto.RegisterRequest;
import com.csc450.fitnessapp.model.User;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    // Verify the credentials and return the user's public details.
    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(
            @RequestBody LoginRequest request
    ) {
        return userService.authenticate(
                        request.email(),
                        request.password()
                )
                .map(user -> ResponseEntity.ok(new UserResponse(user)))
                .orElseGet(() -> ResponseEntity
                        .status(401)
                        .build());
    }


    // Create a new account and return the user's information.
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request
    ) {
        try {
            User newUser = userService.registerUser(request);

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(new UserResponse(newUser));

        } catch (IllegalArgumentException exception) {
            return ResponseEntity
                    .badRequest()
                    .body(java.util.Map.of(
                            "message", exception.getMessage()
                    ));
        }
    }

}
