package com.csc450.fitnessapp.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.csc450.fitnessapp.dto.ForgotPasswordRequest;
import com.csc450.fitnessapp.dto.ResetPasswordRequest;
import com.csc450.fitnessapp.service.PasswordResetService;

@RestController
@RequestMapping("/api/auth")
public class PasswordResetController {

    private final PasswordResetService resetService;

    public PasswordResetController(
            PasswordResetService resetService) {
        this.resetService = resetService;
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(
            @RequestBody ForgotPasswordRequest request) {

        resetService.requestReset(request.getEmail());

        return ResponseEntity.ok(
            Map.of("message",
                "Reset code has been sent to your email.")
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody ResetPasswordRequest request) {

        resetService.resetPassword(
            request.getEmail(),
            request.getCode(),
            request.getNewPassword()
        );

        return ResponseEntity.ok(
            Map.of("message", "Password reset successfully.")
        );
    }
}