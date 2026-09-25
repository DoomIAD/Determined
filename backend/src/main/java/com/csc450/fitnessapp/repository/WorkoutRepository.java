package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.Workout;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;


public interface WorkoutRepository extends JpaRepository<Workout, Integer> {

    // Find all workout routines created by a specific user
    List<Workout> findByUserId(int userId);

    // Find a specific workout belonging to user
    Optional<Workout> findByWorkoutIdAndUserId(int workoutId, int userId);

}