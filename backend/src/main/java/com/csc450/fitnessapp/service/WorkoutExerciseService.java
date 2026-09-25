package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.WorkoutExerciseRequest;
import com.csc450.fitnessapp.dto.WorkoutExerciseResponse;
import com.csc450.fitnessapp.dto.WorkoutExerciseUpdateRequest;
import com.csc450.fitnessapp.model.Exercise;
import com.csc450.fitnessapp.model.Workout;
import com.csc450.fitnessapp.model.WorkoutExercise;
import com.csc450.fitnessapp.model.WorkoutExerciseId;
import com.csc450.fitnessapp.repository.WorkoutRepository;
import com.csc450.fitnessapp.repository.WorkoutExerciseRepository;
import com.csc450.fitnessapp.repository.ExerciseRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WorkoutExerciseService {

    private final WorkoutExerciseRepository workoutExerciseRepository;
    private final WorkoutRepository workoutRepository;
    private final ExerciseRepository exerciseRepository;

    public WorkoutExerciseService(WorkoutExerciseRepository workoutExerciseRepository,
            WorkoutRepository workoutRepository,
            ExerciseRepository exerciseRepository) {
        this.workoutExerciseRepository = workoutExerciseRepository;
        this.workoutRepository = workoutRepository;
        this.exerciseRepository = exerciseRepository;
    }

    // Get all exercises belonging to a specific workout
    public List<WorkoutExerciseResponse> getExercisesByWorkoutId(Integer workoutId) {
        return workoutExerciseRepository.findByWorkoutId(workoutId)
                .stream()
                .map(WorkoutExerciseResponse::new)
                .toList();
    }

    // Find specific workout exercise by composite key
    public WorkoutExerciseResponse getWorkoutExercise(Integer workoutId, Integer exerciseId) {
        return workoutExerciseRepository.findByWorkoutIdAndExerciseId(workoutId, exerciseId)
                .map(WorkoutExerciseResponse::new)
                .orElseThrow(() -> new RuntimeException(
                        "WorkoutExercise not found for workoutId: " + workoutId + " and exerciseId: " + exerciseId));
    }

    // Create a new workout exercise
    public WorkoutExerciseResponse addExerciseToWorkout(Integer workoutId, WorkoutExerciseRequest request) {
        Workout workout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout not found with id: " + workoutId));

        Exercise exercise = exerciseRepository.findById(request.getExerciseId())
                .orElseThrow(() -> new RuntimeException("Exercise not found with id: " + request.getExerciseId()));

        WorkoutExercise workoutExercise = new WorkoutExercise(
                workout,
                exercise,
                request.getSortOrder(),
                request.getSetsTarget(),
                request.getRepsTarget());

        WorkoutExercise saved = workoutExerciseRepository.save(workoutExercise);
        return new WorkoutExerciseResponse(saved);
    }

    // Delete a workout exercise
    public void deleteWorkoutExercise(Integer workoutId, Integer exerciseId) {
        WorkoutExerciseId id = new WorkoutExerciseId(workoutId, exerciseId);

        if (!workoutExerciseRepository.existsById(id)) {
            throw new RuntimeException(
                    "WorkoutExercise not found for workoutId: " + workoutId + " and exerciseId: " + exerciseId);
        }

        workoutExerciseRepository.deleteById(id);
    }

    // Update an existing workout exercise record (set and reps target)
    public WorkoutExerciseResponse updateWorkoutExercise(int workoutId, int exerciseId,
            WorkoutExerciseUpdateRequest request) {
        WorkoutExercise existingWorkoutExercise = workoutExerciseRepository
                .findByWorkoutIdAndExerciseId(workoutId, exerciseId)
                .orElseThrow(() -> new RuntimeException(
                        "WorkoutExercise not found with workoutId: " + workoutId + " and exerciseId: " + exerciseId));

        if (request.getSetsTarget() != null) {
            existingWorkoutExercise.setSetsTarget(request.getSetsTarget());
        }
        if (request.getRepsTarget() != null) {
            existingWorkoutExercise.setRepsTarget(request.getRepsTarget());
        }

        WorkoutExercise updated = workoutExerciseRepository.save(existingWorkoutExercise);
        return new WorkoutExerciseResponse(updated);
    }

    // Update an existing workout exercise record sort order
    public WorkoutExerciseResponse updateWorkoutExerciseSortOrder(int workoutId, int exerciseId, int sortOrder) {
        WorkoutExercise existingWorkoutExercise = workoutExerciseRepository
                .findByWorkoutIdAndExerciseId(workoutId, exerciseId)
                .orElseThrow(() -> new RuntimeException(
                        "WorkoutExercise not found with workoutId: " + workoutId + " and exerciseId: " + exerciseId));

        if (sortOrder >= 1) {
            existingWorkoutExercise.setSortOrder(sortOrder);

        }

        WorkoutExercise updated = workoutExerciseRepository.save(existingWorkoutExercise);
        return new WorkoutExerciseResponse(updated);
    }
}