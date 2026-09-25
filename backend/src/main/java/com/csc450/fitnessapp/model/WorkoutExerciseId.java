package com.csc450.fitnessapp.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class WorkoutExerciseId implements Serializable {

    @Column(name = "workout_id")
    private Integer workoutId;

    @Column(name = "exercise_id")
    private Integer exerciseId;

    public WorkoutExerciseId() {}

    public WorkoutExerciseId(Integer workoutId, Integer exerciseId) {
        this.workoutId = workoutId;
        this.exerciseId = exerciseId;
    }

    // Getters and Setters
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

    // equals and hashCode are required by JPA for composite keys
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        WorkoutExerciseId that = (WorkoutExerciseId) o;
        return Objects.equals(workoutId, that.workoutId) &&
               Objects.equals(exerciseId, that.exerciseId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(workoutId, exerciseId);
    }
}