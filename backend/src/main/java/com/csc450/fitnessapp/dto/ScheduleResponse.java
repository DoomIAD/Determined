package com.csc450.fitnessapp.dto;

import com.csc450.fitnessapp.model.Schedule;

public class ScheduleResponse {

    private final Integer scheduleId;
    private final Integer userId;
    private final String name;
    private final Integer recurrenceType;
    private final Boolean isActive;

    public ScheduleResponse(Schedule schedule) {
        this.scheduleId = schedule.getScheduleId();
        this.userId = schedule.getUserId();
        this.name = schedule.getName();
        this.recurrenceType = schedule.getRecurrenceType();
        this.isActive = schedule.getIsActive(); 
    }

    public Integer getScheduleId() { return scheduleId; }
    public Integer getUserId() { return userId; }
    public String getName() { return name; }
    public Integer getRecurrenceType() { return recurrenceType; }
    public Boolean getIsActive() { return isActive; }
}