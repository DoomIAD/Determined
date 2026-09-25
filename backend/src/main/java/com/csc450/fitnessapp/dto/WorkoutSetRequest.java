package com.csc450.fitnessapp.dto;

import java.math.BigDecimal;

public class WorkoutSetRequest {

    private Integer workoutId;
    private Integer exerciseId;
    private Integer reps;
    private BigDecimal weight;

    public WorkoutSetRequest() {
    }

    public WorkoutSetRequest(Integer workoutId, Integer exerciseId, Integer reps, BigDecimal weight) {
        this.workoutId = workoutId;
        this.exerciseId = exerciseId;
        this.reps = reps;
        this.weight = weight;
    }

    public Integer getWorkoutId() {
        return workoutId;
    }

    public void setWorkoutId(Integer workoutId) {
        this.workoutId = workoutId;
    }

    public Integer getExerciseId() {
        return exerciseId;
    }

    public void setExerciseId(Integer exerciseId) {
        this.exerciseId = exerciseId;
    }

    public Integer getReps() {
        return reps;
    }

    public void setReps(Integer reps) {
        this.reps = reps;
    }

    public BigDecimal getWeight() {
        return weight;
    }

    public void setWeight(BigDecimal weight) {
        this.weight = weight;
    }
}