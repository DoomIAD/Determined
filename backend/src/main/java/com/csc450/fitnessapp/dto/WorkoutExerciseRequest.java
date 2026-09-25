package com.csc450.fitnessapp.dto;

public class WorkoutExerciseRequest {

    private Integer workoutId;
    private Integer exerciseId;
    private Integer sortOrder;
    private Integer setsTarget;
    private Integer repsTarget;

    public WorkoutExerciseRequest() {
    }

    public WorkoutExerciseRequest(Integer workoutID, Integer exerciseId, Integer sortOrder, Integer setsTarget,
            Integer repsTarget) {
        this.workoutId = workoutID;
        this.exerciseId = exerciseId;
        this.sortOrder = sortOrder;
        this.setsTarget = setsTarget;
        this.repsTarget = repsTarget;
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