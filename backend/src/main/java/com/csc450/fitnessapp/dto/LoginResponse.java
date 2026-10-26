package com.csc450.fitnessapp.dto;

public record LoginResponse(
        UserResponse user,
        String token
) {
}
