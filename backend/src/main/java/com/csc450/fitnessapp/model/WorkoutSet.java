package com.csc450.fitnessapp.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "workout_sets")
public class WorkoutSet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "workout_set_id")
    private Integer workoutSetId;

    @Column(name = "workout_id", insertable = false, updatable = false)
    private Integer workoutId;

    @Column(name = "exercise_id", insertable = false, updatable = false)
    private Integer exerciseId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumns({
            @JoinColumn(name = "workout_id", referencedColumnName = "workout_id"),
            @JoinColumn(name = "exercise_id", referencedColumnName = "exercise_id")
    })
    private WorkoutExercise workoutExercise;

    @Column(name = "reps")
    private Integer reps;

    @Column(name = "weight")
    private BigDecimal weight;

    // Timestamp
    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    // Default constructor required by JPA
    public WorkoutSet() {
    }

    // Custom constructor for convenient instantiation
    public WorkoutSet(WorkoutExercise workoutExercise, Integer reps, BigDecimal weight, LocalDateTime completedAt) {
        this.workoutExercise = workoutExercise;
        this.reps = reps;
        this.weight = weight;
        this.completedAt = completedAt;
    }

    // Getters and Setters
    public Integer getWorkoutSetId() {
        return workoutSetId;
    }

    public void setWorkoutSetId(Integer workoutSetId) {
        this.workoutSetId = workoutSetId;
    }

    public WorkoutExercise getWorkoutExercise() {
        return workoutExercise;
    }

    public void setWorkoutExercise(WorkoutExercise workoutExercise) {
        this.workoutExercise = workoutExercise;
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

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }
    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
}