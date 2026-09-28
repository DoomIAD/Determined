package com.csc450.fitnessapp.dto;

import java.math.BigDecimal;

public class WorkoutSetUpdateRequest {

    private Integer reps;
    private BigDecimal weight;

    public WorkoutSetUpdateRequest() {
    }

    public WorkoutSetUpdateRequest(Integer reps, BigDecimal weight) {
        this.reps = reps;
        this.weight = weight;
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