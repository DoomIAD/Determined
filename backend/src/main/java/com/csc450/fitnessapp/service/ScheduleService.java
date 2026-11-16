package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.ScheduleResponse;
import com.csc450.fitnessapp.model.Schedule;
import com.csc450.fitnessapp.repository.ScheduleRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;

    public ScheduleService(ScheduleRepository scheduleRepository) {
        this.scheduleRepository = scheduleRepository;
    }

    // Get all schedules for a specific user
    public List<ScheduleResponse> getSchedulesByUserId(int userId) {
        return scheduleRepository.findByUserId(userId)
                .stream()
                .map(ScheduleResponse::new)
                .collect(Collectors.toList());
    }

    // Get a single schedule by ID and User ID
    public Schedule getScheduleByIdAndUserId(int scheduleId, int userId) {
        Optional<Schedule> schedule = scheduleRepository.findById(scheduleId);
        if (schedule.isPresent() && schedule.get().getUserId() == userId) {
            return schedule.get();
        }
        return null;
    }

    // Create a new schedule
    public ScheduleResponse createSchedule(Schedule schedule) {
        Schedule savedSchedule = scheduleRepository.save(schedule);
        return new ScheduleResponse(savedSchedule);
    }

    // Update an existing schedule
    public ScheduleResponse updateSchedule(int scheduleId, Schedule updatedDetails) {
        Schedule existingSchedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new RuntimeException("Schedule not found with id: " + scheduleId));

        // Update allowed fields only if they are provided in the updatedDetails except
        // for userId and scheduleId which should not be updated
        if (updatedDetails.getName() != null) {
            existingSchedule.setName(updatedDetails.getName());
        }
        if (updatedDetails.getRecurrenceType() != null) {
            existingSchedule.setRecurrenceType(updatedDetails.getRecurrenceType());
        }
        if (updatedDetails.getIsActive() != null) {
            existingSchedule.setIsActive(updatedDetails.getIsActive());
        }

        Schedule savedSchedule = scheduleRepository.save(existingSchedule);
        return new ScheduleResponse(savedSchedule);
    }

    // Delete a schedule
    public void deleteSchedule(int scheduleId) {
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new RuntimeException("Schedule not found with id: " + scheduleId));

        scheduleRepository.delete(schedule);
    }
}