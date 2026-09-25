package com.csc450.fitnessapp.dto;

public class WorkoutExerciseUpdateRequest {

    private Integer setsTarget;
    private Integer repsTarget;

    public WorkoutExerciseUpdateRequest() {
    }

    public WorkoutExerciseUpdateRequest(Integer setsTarget,
            Integer repsTarget) {

        this.setsTarget = setsTarget;
        this.repsTarget = repsTarget;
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
