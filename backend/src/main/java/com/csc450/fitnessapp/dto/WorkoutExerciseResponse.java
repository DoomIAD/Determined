package com.csc450.fitnessapp.dto;

import com.csc450.fitnessapp.model.WorkoutExercise;

public class WorkoutExerciseResponse {

    private final Integer workoutId;
    private final Integer exerciseId;
    private final String exerciseName;
    private final Integer sortOrder;
    private final Integer setsTarget;
    private final Integer repsTarget;

    public WorkoutExerciseResponse(WorkoutExercise workoutExercise) {
        this.workoutId = workoutExercise.getId().getWorkoutId();
        this.exerciseId = workoutExercise.getId().getExerciseId();
        this.exerciseName = workoutExercise.getExercise().getName();
        this.sortOrder = workoutExercise.getSortOrder();
        this.setsTarget = workoutExercise.getSetsTarget();
        this.repsTarget = workoutExercise.getRepsTarget();
    }

    public Integer getWorkoutId() { return workoutId; }
    public Integer getExerciseId() { return exerciseId; }
    public String getExerciseName() { return exerciseName; }
    public Integer getSortOrder() { return sortOrder; }
    public Integer getSetsTarget() { return setsTarget; }
    public Integer getRepsTarget() { return repsTarget; }
}