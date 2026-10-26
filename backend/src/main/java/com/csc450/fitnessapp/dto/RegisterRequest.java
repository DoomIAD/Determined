package com.csc450.fitnessapp.dto;

public record RegisterRequest(
        String firstName,
        String lastName,
        String email,
        String username,
        String password
) {

}
