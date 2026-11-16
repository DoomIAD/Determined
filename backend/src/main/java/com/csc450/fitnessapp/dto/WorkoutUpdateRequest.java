package com.csc450.fitnessapp.dto;
import java.time.LocalTime;
import java.util.List;

public class WorkoutUpdateRequest {

    private String name; 
    private String description;
    private Integer scheduleId;
    private Integer dayOfWeek;
    private LocalTime startTime;
    private Integer iconId;
    private List<Integer> exerciseIds;

// Getters and Setters
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Integer getScheduleId() { return scheduleId; }
    public void setScheduleId(Integer scheduleId) { this.scheduleId = scheduleId; }

    public Integer getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(Integer dayOfWeek) { this.dayOfWeek = dayOfWeek; }

    public LocalTime getStartTime() { return startTime; }
    public void setStartTime(LocalTime startTime) { this.startTime = startTime; }

    public Integer getIconId() { return iconId; }
    public void setIconId(Integer iconId) { this.iconId = iconId; }

    public List<Integer> getExerciseIds() { return exerciseIds; }
    public void setExerciseIds(List<Integer> exerciseIds) { this.exerciseIds = exerciseIds; }

}