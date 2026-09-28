package com.csc450.fitnessapp.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class WorkoutRequest {

    @NotNull(message = "User ID is required")
    private int userId;

    @NotBlank(message = "Workout name is required")
    private String workoutName;

    private String workoutDescription;

    public WorkoutRequest() {
    }

    public WorkoutRequest(int userId, String workoutName, String workoutDescription) {
        this.userId = userId;
        this.workoutName = workoutName;
        this.workoutDescription = workoutDescription;
    }

    public int getUserId() {
        return userId;
    }

    public void setUserId(int userId) {
        this.userId = userId;
    }

    public String getWorkoutName() {
        return workoutName;
    }

    public void setWorkoutName(String workoutName) {
        this.workoutName = workoutName;
    }

    public String getWorkoutDescription() {
        return workoutDescription;
    }

    public void setWorkoutDescription(String workoutDescription) {
        this.workoutDescription = workoutDescription;
    }
}