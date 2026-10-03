package com.csc450.fitnessapp.dto;

public record LoginRequest(
        String email,
        String password
) {}
