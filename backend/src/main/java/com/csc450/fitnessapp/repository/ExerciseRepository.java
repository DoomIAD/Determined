package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.Exercise;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;


public interface ExerciseRepository extends JpaRepository<Exercise, Integer>, JpaSpecificationExecutor<Exercise> {

Page<Exercise> findByCategoryIgnoreCase(String category, Pageable pageable);

    Page<Exercise> findByLevelIgnoreCase(String level, Pageable pageable);

    Page<Exercise> findByNameContainingIgnoreCase(String name, Pageable pageable);
    
    Page<Exercise> findByCategoryIgnoreCaseAndNameContainingIgnoreCase(
            String category, 
            String name, 
            Pageable pageable
    );
}