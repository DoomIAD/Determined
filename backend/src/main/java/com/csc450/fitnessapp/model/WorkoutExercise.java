package com.csc450.fitnessapp.model;

import jakarta.persistence.*;

@Entity
@Table(name = "workout_exercises")
public class WorkoutExercise {
@EmbeddedId
    private WorkoutExerciseId id;


    @Column(name = "workout_id", insertable = false, updatable = false)
    private Integer workoutId;

    @Column(name = "exercise_id", insertable = false, updatable = false)
    private Integer exerciseId;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("workoutId")
    @JoinColumn(name = "workout_id")
    private Workout workout;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("exerciseId")
    @JoinColumn(name = "exercise_id")
    private Exercise exercise;

    
    @Column(name = "sort_order")
    private Integer sortOrder;

    @Column(name = "sets_target")
    private Integer setsTarget;

    @Column(name = "reps_target")
    private Integer repsTarget;

    // Constructors
    public WorkoutExercise() {
    }

    public WorkoutExercise(Workout workout, Exercise exercise, Integer sortOrder, Integer setsTarget,
            Integer repsTarget) {
        this.workout = workout;
        this.exercise = exercise;
        this.id = new WorkoutExerciseId(workout.getWorkoutId(), exercise.getExerciseId());
        this.sortOrder = sortOrder;
        this.setsTarget = setsTarget;
        this.repsTarget = repsTarget;
    }

    // Getters and Setters
    public WorkoutExerciseId getId() {
        return id;
    }

    public void setId(WorkoutExerciseId id) {
        this.id = id;
    }
    public Integer getWorkoutId() {
        return workoutId != null ? workoutId : (workout != null ? workout.getWorkoutId() : null);
    }
    public void setWorkoutId(Integer workoutId) {
        this.workoutId = workoutId;
    }

    public Integer getExerciseId() {
        return exerciseId != null ? exerciseId : (exercise != null ? exercise.getExerciseId() : null);
    }

    public void setExerciseId(Integer exerciseId) {
        this.exerciseId = exerciseId;
    }

    public Workout getWorkout() {
        return workout;
    }

    public void setWorkout(Workout workout) {
        this.workout = workout;
    }

    public Exercise getExercise() {
        return exercise;
    }

    public void setExercise(Exercise exercise) {
        this.exercise = exercise;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public void setSortOrder(Integer sortOrder) {
        this.sortOrder = sortOrder;
    }

    public Integer getSetsTarget() {
        return setsTarget;
    }

    public void setSetsTarget(Integer setsTarget) {
        this.setsTarget = setsTarget;
    }

    public Integer getRepsTarget() {
        return repsTarget;
    }

    public void setRepsTarget(Integer repsTarget) {
        this.repsTarget = repsTarget;
    }
}