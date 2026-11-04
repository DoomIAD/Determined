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
    public ScheduleResponse updateSchedule(int scheduleId, int userId, Schedule updatedDetails) {
        Schedule existingSchedule = getScheduleByIdAndUserId(scheduleId, userId);
        if (existingSchedule == null) {
            throw new RuntimeException("Schedule not found or unauthorized for user ID: " + userId);
        }

        // Update fields (adjust fields to match your Schedule entity setters)
        existingSchedule.setName(updatedDetails.getName());
        existingSchedule.setRecurrenceType(updatedDetails.getRecurrenceType());
        existingSchedule.setIsActive(updatedDetails.getIsActive());

        Schedule savedSchedule = scheduleRepository.save(existingSchedule);
        return new ScheduleResponse(savedSchedule);
    }

    // Delete a schedule
    public void deleteSchedule(int scheduleId, int userId) {
        Schedule schedule = getScheduleByIdAndUserId(scheduleId, userId);
        if (schedule != null) {
            scheduleRepository.delete(schedule);
        } else {
            throw new RuntimeException("Schedule not found or unauthorized for user ID: " + userId);
        }
    }
}