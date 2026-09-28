package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.WorkoutRequest;
import com.csc450.fitnessapp.dto.WorkoutResponse;
import com.csc450.fitnessapp.dto.WorkoutUpdateRequest;
import com.csc450.fitnessapp.model.Workout;
import com.csc450.fitnessapp.repository.WorkoutRepository;

import java.util.List;

import org.springframework.stereotype.Service;

@Service
public class WorkoutService {
    private final WorkoutRepository workoutRepository;

    public WorkoutService(WorkoutRepository workoutRepository) {
        this.workoutRepository = workoutRepository;
    }

    // Get all workouts for a specific user
    public List<WorkoutResponse> getWorkoutsByUserId(int userId) {
        return workoutRepository.findByUserId(userId)
                .stream()
                .map(WorkoutResponse::new)
                .toList();
    }

    // Find user specific workout
    public Workout getWorkoutByWorkoutIdAndUserId(int workoutId, int userId) {
        return workoutRepository.findByWorkoutIdAndUserId(workoutId, userId)
                .orElse(null);
    }

    // Create a new workout
    public WorkoutResponse createWorkout(WorkoutRequest request) {
        Workout workout = new Workout(
                request.getUserId(),
                request.getWorkoutName(),
                request.getWorkoutDescription());
        Workout saved = workoutRepository.save(workout);

        return new WorkoutResponse(saved);
    }

    // Delete a workout
    public void deleteWorkout(int workoutId) {
        workoutRepository.deleteById(workoutId);
    }

    // Update an existing workout
    public WorkoutResponse updateWorkout(int workoutId, WorkoutUpdateRequest request) {
        Workout existingWorkout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout not found with id: " + workoutId));

        existingWorkout.setWorkoutName(request.getWorkoutName());
        existingWorkout.setWorkoutDescription(request.getWorkoutDescription());

        Workout updated = workoutRepository.save(existingWorkout);
        return new WorkoutResponse(updated);
    }

}
