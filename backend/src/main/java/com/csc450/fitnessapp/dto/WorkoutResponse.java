package com.csc450.fitnessapp.dto;

import com.csc450.fitnessapp.model.Workout;
import java.time.LocalDateTime;

public class WorkoutResponse {

    private final int workoutId;
    private final int userId;
    private final String workoutName;
    private final String workoutDescription;
    private final LocalDateTime createdAt;
    private final LocalDateTime updatedAt;

    //Create the API Response
    public WorkoutResponse(Workout workout) {
        this.workoutId = workout.getWorkoutId();
        this.userId = workout.getUserId();
        this.workoutName = workout.getWorkoutName();
        this.workoutDescription = workout.getWorkoutDescription();
        this.createdAt = workout.getCreatedAt();
        this.updatedAt = workout.getUpdatedAt();
    }

    public int getWorkoutId() {
        return workoutId;
    }

    public int getUserId() {
        return userId;
    }

    public String getWorkoutName() {
        return workoutName;
    }

    public String getWorkoutDescription() {
        return workoutDescription;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}