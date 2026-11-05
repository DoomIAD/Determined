package com.csc450.fitnessapp.dto;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public class WorkoutWithExercisesRequest {
    private int userId; 
    private Integer scheduleId;
    private String name;
    private String description;
    private Integer dayOfWeek;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalTime startTime;
    private Integer iconId;
    private List<Integer> exerciseIds;

    // Getters and Setters
    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    public Integer getScheduleId() { return scheduleId; }
    public void setScheduleId(Integer scheduleId) { this.scheduleId = scheduleId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(Integer dayOfWeek) { this.dayOfWeek = dayOfWeek; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }

    public Integer getIconId() { return iconId; }
    public void setIconId(Integer iconId) { this.iconId = iconId; }

    public List<Integer> getExerciseIds() { return exerciseIds; }
    public void setExerciseIds(List<Integer> exerciseIds) { this.exerciseIds = exerciseIds; }
}