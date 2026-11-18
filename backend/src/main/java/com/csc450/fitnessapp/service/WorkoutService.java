package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.WorkoutRequest;
import com.csc450.fitnessapp.dto.WorkoutResponse;
import com.csc450.fitnessapp.dto.WorkoutUpdateRequest;
import com.csc450.fitnessapp.dto.WorkoutWithExercisesRequest;
import com.csc450.fitnessapp.model.Exercise;
import com.csc450.fitnessapp.model.Schedule;
import com.csc450.fitnessapp.model.Workout;
import com.csc450.fitnessapp.model.WorkoutExercise;
import com.csc450.fitnessapp.repository.WorkoutRepository;
import com.csc450.fitnessapp.repository.ExerciseRepository;
import com.csc450.fitnessapp.repository.WorkoutExerciseRepository;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class WorkoutService {
    private final WorkoutRepository workoutRepository;
    private final ExerciseRepository exerciseRepository;
    private final WorkoutExerciseRepository workoutExerciseRepository;

    public WorkoutService(WorkoutRepository workoutRepository, ExerciseRepository exerciseRepository,
            WorkoutExerciseRepository workoutExerciseRepository) {
        this.workoutRepository = workoutRepository;
        this.exerciseRepository = exerciseRepository;
        this.workoutExerciseRepository = workoutExerciseRepository;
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

    @Transactional
    public WorkoutResponse createWorkoutWithExercises(WorkoutWithExercisesRequest request) {
        // save workout first
        Workout workout = new Workout();
        workout.setUserId(request.getUserId());
        workout.setScheduleId(request.getScheduleId());
        workout.setWorkoutName(request.getName());
        workout.setWorkoutDescription(request.getDescription());
        workout.setDayOfWeek(request.getDayOfWeek());
        workout.setStartTime(request.getStartTime());
        workout.setIconId(request.getIconId());

        Workout savedWorkout = workoutRepository.save(workout);

        // loop through exercise id list and add it to workout exercise
        if (request.getExerciseIds() != null) {
            int sortOrder = 1;
            for (Integer exerciseId : request.getExerciseIds()) {
                Exercise exercise = exerciseRepository.findById(exerciseId)
                        .orElseThrow(() -> new RuntimeException("Exercise not found with id: " + exerciseId));

                WorkoutExercise workoutExercise = new WorkoutExercise();

                workoutExercise.setWorkout(savedWorkout);
                workoutExercise.setExercise(exercise);

                workoutExercise.setSortOrder(sortOrder++);

                workoutExercise.setSetsTarget(0);
                workoutExercise.setRepsTarget(10);

                workoutExerciseRepository.save(workoutExercise);
            }
        }

        return new WorkoutResponse(savedWorkout);
    }

    // Delete a workout
    public void deleteWorkout(int workoutId) {
        workoutRepository.deleteById(workoutId);
    }

@Transactional
    public WorkoutResponse updateWorkout(int workoutId, WorkoutUpdateRequest request) {
        Workout existingWorkout = workoutRepository.findById(workoutId)
                .orElseThrow(() -> new RuntimeException("Workout not found with id: " + workoutId));

        // Update fields
        existingWorkout.setWorkoutName(request.getName());
        existingWorkout.setWorkoutDescription(request.getDescription());
        existingWorkout.setDayOfWeek(request.getDayOfWeek());
        existingWorkout.setStartTime(request.getStartTime());
        existingWorkout.setIconId(request.getIconId());

        if (request.getExerciseIds() != null) {
            // delete old mapping
            workoutExerciseRepository.deleteByWorkoutId(workoutId);

            // create new mapping
            for (Integer exerciseId : request.getExerciseIds()) {
                Exercise exercise = exerciseRepository.findById(exerciseId)
                        .orElseThrow(() -> new RuntimeException("Exercise not found with id: " + exerciseId));

                WorkoutExercise mapping = new WorkoutExercise();
                
                mapping.setWorkout(existingWorkout);
                mapping.setExercise(exercise);

                workoutExerciseRepository.save(mapping);
            }
        }

        Workout updated = workoutRepository.save(existingWorkout);
        return new WorkoutResponse(updated);
    }

}
