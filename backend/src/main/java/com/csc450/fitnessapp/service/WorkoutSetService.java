package com.csc450.fitnessapp.service;


import com.csc450.fitnessapp.dto.WorkoutSetRequest;
import com.csc450.fitnessapp.dto.WorkoutSetResponse;
import com.csc450.fitnessapp.model.WorkoutExercise;
import com.csc450.fitnessapp.model.WorkoutExerciseId;
import com.csc450.fitnessapp.model.WorkoutSet;
import com.csc450.fitnessapp.repository.WorkoutExerciseRepository;
import com.csc450.fitnessapp.repository.WorkoutSetRepository;
import org.springframework.stereotype.Service;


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

        // Create new workout set entity
        WorkoutSet workoutSet = new WorkoutSet(
                workoutExercise,
                request.getReps(),
                request.getWeight(),
                null);

        // save to db
        WorkoutSet saved = workoutSetRepository.save(workoutSet);

        return new WorkoutSetResponse(saved);
    }

    // Delete a set
    public void deleteWorkoutSet(int workoutSetId) {
        workoutSetRepository.deleteById(workoutSetId);
    }
}