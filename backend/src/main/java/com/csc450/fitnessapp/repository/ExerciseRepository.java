package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.Exercise;
import org.springframework.data.jpa.repository.JpaRepository;


import java.util.List;


public interface ExerciseRepository extends JpaRepository<Exercise, Integer> { // Changed Long to Integer

    List<Exercise> findByCategoryIgnoreCase(String category);

    List<Exercise> findByLevelIgnoreCase(String level);

    List<Exercise> findByNameContainingIgnoreCase(String name);
}