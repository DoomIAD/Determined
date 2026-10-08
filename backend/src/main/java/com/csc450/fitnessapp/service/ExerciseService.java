package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.model.Exercise;
import com.csc450.fitnessapp.repository.ExerciseRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ExerciseService {

    private final ExerciseRepository exerciseRepository;


    public ExerciseService(ExerciseRepository exerciseRepository) {
        this.exerciseRepository = exerciseRepository;
    }

    public List<Exercise> getAllExercises() {
        return exerciseRepository.findAll();
    }

    public Optional<Exercise> getExerciseById(Integer id) {
        return exerciseRepository.findById(id);
    }

    public List<Exercise> getExercisesByCategory(String category) {
        return exerciseRepository.findByCategoryIgnoreCase(category);
    }

    public List<Exercise> searchExercisesByName(String name) {
        return exerciseRepository.findByNameContainingIgnoreCase(name);
    }

    public Exercise createExercise(Exercise exercise) {
        return exerciseRepository.save(exercise);
    }

    public Optional<Exercise> updateExercise(Integer id, Exercise exerciseDetails) {
        return exerciseRepository.findById(id).map(existingExercise -> {
            existingExercise.setName(exerciseDetails.getName());
            existingExercise.setEquipment(exerciseDetails.getEquipment());
            existingExercise.setInstructions(exerciseDetails.getInstructions());
            existingExercise.setPrimaryMuscles(exerciseDetails.getPrimaryMuscles());
            existingExercise.setForce(exerciseDetails.getForce());
            existingExercise.setLevel(exerciseDetails.getLevel());
            existingExercise.setMechanic(exerciseDetails.getMechanic());
            existingExercise.setCategory(exerciseDetails.getCategory());
            existingExercise.setMetValue(exerciseDetails.getMetValue());
            existingExercise.setSecondaryMuscles(exerciseDetails.getSecondaryMuscles());
            existingExercise.setImages(exerciseDetails.getImages());
            return exerciseRepository.save(existingExercise);
        });
    }

    public boolean deleteExercise(Integer id) {
        if (exerciseRepository.existsById(id)) {
            exerciseRepository.deleteById(id);
            return true;
        }
        return false;
    }
}