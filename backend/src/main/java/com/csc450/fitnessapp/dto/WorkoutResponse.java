package com.csc450.fitnessapp.dto;

import com.csc450.fitnessapp.model.Workout;
import java.time.LocalDateTime;
import java.time.LocalTime;

public class WorkoutResponse {

    private final int workoutId;
    private final int userId;
    private final Integer scheduleId;
    private final String workoutName;
    private final String workoutDescription;
    private final Integer dayOfWeek;
    private final LocalTime startTime;
    private final Integer iconId;
    private final LocalDateTime createdAt;
    private final LocalDateTime updatedAt;

    //Create the API Response
    public WorkoutResponse(Workout workout) {
        this.workoutId = workout.getWorkoutId();
        this.userId = workout.getUserId();
        this.scheduleId = workout.getScheduleId();
        this.workoutName = workout.getWorkoutName();
        this.workoutDescription = workout.getWorkoutDescription();
        this.dayOfWeek = workout.getDayOfWeek();
        this.startTime = workout.getStartTime();
        this.iconId = workout.getIconId();
        this.createdAt = workout.getCreatedAt();
        this.updatedAt = workout.getUpdatedAt();
    }

    public int getWorkoutId() {
        return workoutId;
    }

    public int getUserId() {
        return userId;
    }

    public Integer getScheduleId() {
        return scheduleId;
    }

    public String getWorkoutName() {
        return workoutName;
    }

    public String getWorkoutDescription() {
        return workoutDescription;
    }

    public Integer getDayOfWeek() {
        return dayOfWeek;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public Integer getIconId() {
        return iconId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}