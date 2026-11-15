package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.model.Schedule;
import com.csc450.fitnessapp.repository.ScheduleRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/schedules")
public class ScheduleController {

    private final ScheduleRepository scheduleRepository;

    public ScheduleController(ScheduleRepository scheduleRepository) {
        this.scheduleRepository = scheduleRepository;
    }

    // Get all schedules for a specific user
    @GetMapping("/GetUserSchedules/user/{userId}")
    public List<Schedule> getSchedulesByUserId(@PathVariable Integer userId) {
        return scheduleRepository.findByUserId(userId);
    }

    // Create a new schedule 
    @PostMapping("/CreateSchedule")
    public ResponseEntity<Schedule> createSchedule(@RequestBody Schedule schedule) {
        schedule.setScheduleId(null);
        
        // Save to database
        Schedule savedSchedule = scheduleRepository.save(schedule);
        return new ResponseEntity<>(savedSchedule, HttpStatus.CREATED);
    }

    // Delete a schedule by ID
    @DeleteMapping("/DeleteSchedule/schedules/{scheduleId}")
    public ResponseEntity<Void> deleteSchedule(@PathVariable Integer scheduleId) {
        if (!scheduleRepository.existsById(scheduleId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Schedule not found with ID: " + scheduleId);
        }
        
        scheduleRepository.deleteById(scheduleId);
        return ResponseEntity.noContent().build(); 
    }
}