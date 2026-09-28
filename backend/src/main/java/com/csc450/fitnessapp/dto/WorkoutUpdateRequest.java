package com.csc450.fitnessapp.dto;

public class WorkoutUpdateRequest {

    private String workoutName;

    private String workoutDescription;

    public WorkoutUpdateRequest() {
    }

    public WorkoutUpdateRequest(String workoutName, String workoutDescription) {
        this.workoutName = workoutName;
        this.workoutDescription = workoutDescription;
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