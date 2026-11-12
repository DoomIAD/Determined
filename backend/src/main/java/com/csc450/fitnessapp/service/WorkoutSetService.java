package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.WorkoutSetRequest;
import com.csc450.fitnessapp.dto.WorkoutSetResponse;
import com.csc450.fitnessapp.dto.WorkoutSetUpdateRequest;
import com.csc450.fitnessapp.model.WorkoutExercise;
import com.csc450.fitnessapp.model.WorkoutExerciseId;
import com.csc450.fitnessapp.model.WorkoutSet;
import com.csc450.fitnessapp.repository.WorkoutExerciseRepository;
import com.csc450.fitnessapp.repository.WorkoutSetRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class WorkoutSetService {

    private final WorkoutSetRepository workoutSetRepository;
    private final WorkoutExerciseRepository workoutExerciseRepository;

    public WorkoutSetService(WorkoutSetRepository workoutSetRepository,
            WorkoutExerciseRepository workoutExerciseRepository) {
        this.workoutSetRepository = workoutSetRepository;
        this.workoutExerciseRepository = workoutExerciseRepository;
    }

    // Get the sets by workout and exercise id
    public List<WorkoutSetResponse> getSetsByWorkoutAndExercise(Integer workoutId, Integer exerciseId) {
        return workoutSetRepository
                .findByWorkoutIdAndExerciseId(workoutId, exerciseId)
                .stream()
                .map(WorkoutSetResponse::new)
                .toList();
    }

    // Create a new set
    public WorkoutSetResponse createWorkoutSet(Integer workoutId, Integer exerciseId, WorkoutSetRequest request) {
        // Find parent workout exercise by id
        WorkoutExerciseId key = new WorkoutExerciseId(workoutId, exerciseId);
        WorkoutExercise workoutExercise = workoutExerciseRepository.findById(key)
                .orElseThrow(() -> new RuntimeException(
                        "WorkoutExercise not found for workoutId: " + workoutId + " and exerciseId: " + exerciseId));


        LocalDateTime completedAt = LocalDateTime.now();
        
        // Create new workout set entity
        WorkoutSet workoutSet = new WorkoutSet(
                workoutExercise,
                request.getReps(),
                request.getWeight(),
                completedAt);

        // save to db
        WorkoutSet saved = workoutSetRepository.save(workoutSet);

        return new WorkoutSetResponse(saved);
    }

    // Delete a set
    public void deleteWorkoutSet(int workoutSetId) {
        workoutSetRepository.deleteById(workoutSetId);
    }

    // Update an existing workout set (reps and weight)
    public WorkoutSetResponse updateWorkoutSet(int setId, WorkoutSetUpdateRequest request) {
        WorkoutSet existingSet = workoutSetRepository.findById(setId)
                .orElseThrow(() -> new RuntimeException("WorkoutSet not found with id: " + setId));

        if (request.getReps() != null) {
            existingSet.setReps(request.getReps());
        }
        if (request.getWeight() != null) {
            existingSet.setWeight(request.getWeight());
        }

        WorkoutSet updated = workoutSetRepository.save(existingSet);
        return new WorkoutSetResponse(updated);
    }

    // Mark sets completed
    public WorkoutSetResponse markWorkoutSetComplete(int setId, boolean completed) {
        WorkoutSet existingSet = workoutSetRepository.findById(setId)
                .orElseThrow(() -> new RuntimeException("WorkoutSet not found with id: " + setId));

        if (completed) {
            existingSet.setCompletedAt(LocalDateTime.now());
        } else {
            existingSet.setCompletedAt(null);
        }

        WorkoutSet updated = workoutSetRepository.save(existingSet);
        return new WorkoutSetResponse(updated);
    }

}