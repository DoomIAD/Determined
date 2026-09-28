package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.WorkoutSet;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface WorkoutSetRepository extends JpaRepository<WorkoutSet, Integer> {


    // Find the workoutset by workoutset id
    List<WorkoutSet> findByWorkoutSetId(Integer workoutSetId);

    // Find the workoutset by workout and exercise id
    List<WorkoutSet> findByWorkoutIdAndExerciseId(Integer workoutId, Integer exerciseId);
}