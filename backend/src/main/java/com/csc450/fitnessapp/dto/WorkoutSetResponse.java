package com.csc450.fitnessapp.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.csc450.fitnessapp.model.WorkoutSet;

public class WorkoutSetResponse {

    private final Integer workoutSetId;
    private final Integer workoutId;
    private final Integer exerciseId;
    private final Integer reps;
    private final BigDecimal weight;
    private final LocalDateTime completedAt;

    public WorkoutSetResponse(WorkoutSet workoutSet) {
        this.workoutSetId = workoutSet.getWorkoutSetId();
        this.workoutId = workoutSet.getWorkoutExercise().getId().getWorkoutId();
        this.exerciseId = workoutSet.getWorkoutExercise().getId().getExerciseId();
        this.reps = workoutSet.getReps();
        this.weight = workoutSet.getWeight();
        this.completedAt = workoutSet.getCompletedAt();
    }

    public Integer getWorkoutSetId() { return workoutSetId; }
    public Integer getWorkoutId() { return workoutId; }
    public Integer getExerciseId() { return exerciseId; }
    public Integer getReps() { return reps; }
    public BigDecimal getWeight() { return weight; }
    public LocalDateTime getCompletedAt() { return completedAt; }
}