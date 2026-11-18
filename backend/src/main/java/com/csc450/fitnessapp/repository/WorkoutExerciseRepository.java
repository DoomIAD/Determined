package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.WorkoutExercise;
import com.csc450.fitnessapp.model.WorkoutExerciseId;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;
import java.util.Optional;


public interface WorkoutExerciseRepository extends JpaRepository<WorkoutExercise, WorkoutExerciseId> {

    // Find all exercises within same workout
    List<WorkoutExercise> findByWorkoutId(Integer workoutId);

    // Find specfic exercise with workout and exercise id
    Optional<WorkoutExercise> findByWorkoutIdAndExerciseId(Integer workoutId, Integer exerciseId);

    // Delete exercise mapping
    void deleteByWorkoutId(Integer workoutId);
}