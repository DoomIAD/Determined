package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.Exercise;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExerciseRepository extends JpaRepository<Exercise, Integer> {

    // Find an exercise by name
    Optional<Exercise> findByName(String name);

    // Search exercises by keyword 
    List<Exercise> findByNameContainingIgnoreCase(String keyword);

    // Check if an exercise with a specific name exists
    boolean existsByName(String name);
}