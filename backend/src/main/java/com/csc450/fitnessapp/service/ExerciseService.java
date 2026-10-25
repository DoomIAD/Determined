package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.ExerciseResponse;
import com.csc450.fitnessapp.model.Exercise;
import com.csc450.fitnessapp.repository.ExerciseRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import jakarta.persistence.criteria.Predicate;

@Service
public class ExerciseService {

    private final ExerciseRepository exerciseRepository;

    public ExerciseService(ExerciseRepository exerciseRepository) {
        this.exerciseRepository = exerciseRepository;
    }

    public Page<ExerciseResponse> getAllExercises(Pageable pageable) {
        return exerciseRepository.findAll(pageable)
                .map(ExerciseResponse::new);
    }

    public Optional<ExerciseResponse> getExerciseById(Integer id) {
        return exerciseRepository.findById(id)
                .map(ExerciseResponse::new);
    }

    public Page<ExerciseResponse> getExercisesByCategory(String category, Pageable pageable) {
        return exerciseRepository.findByCategoryIgnoreCase(category, pageable)
                .map(ExerciseResponse::new);
    }

    public Page<ExerciseResponse> searchExercisesByName(String name, Pageable pageable) {
        return exerciseRepository.findByNameContainingIgnoreCase(name, pageable)
                .map(ExerciseResponse::new);
    }

    public Page<ExerciseResponse> getExercisesByCategoryAndName(String category, String name, Pageable pageable) {
        return exerciseRepository.findByCategoryIgnoreCaseAndNameContainingIgnoreCase(category, name, pageable)
                .map(ExerciseResponse::new);
    }

    private ExerciseResponse convertToExerciseResponse(Exercise exercise) {
        ExerciseResponse response = new ExerciseResponse();
        response.setExerciseId(exercise.getExerciseId());
        response.setName(exercise.getName());
        response.setCategory(exercise.getCategory());
        response.setLevel(exercise.getLevel());
        response.setForce(exercise.getForce());
        response.setMechanic(exercise.getMechanic());
        response.setPrimaryMuscles(exercise.getPrimaryMuscles());
        response.setInstructions(exercise.getInstructions());
        return response;
    }

    public Page<ExerciseResponse> getFilteredExercises(
            String category, String search, String level, String force, String mechanic, Pageable pageable) {

        Specification<Exercise> spec = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (category != null && !category.isBlank()) {
                predicates.add(
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("category")), category.toLowerCase()));
            }
            if (search != null && !search.isBlank()) {
                predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("name")),
                        "%" + search.toLowerCase() + "%"));
            }
            if (level != null && !level.isBlank()) {
                predicates.add(criteriaBuilder.equal(criteriaBuilder.lower(root.get("level")), level.toLowerCase()));
            }
            if (force != null && !force.isBlank()) {
                predicates.add(criteriaBuilder.equal(criteriaBuilder.lower(root.get("force")), force.toLowerCase()));
            }
            if (mechanic != null && !mechanic.isBlank()) {
                predicates.add(
                        criteriaBuilder.equal(criteriaBuilder.lower(root.get("mechanic")), mechanic.toLowerCase()));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        return exerciseRepository.findAll(spec, pageable)
                .map(this::convertToExerciseResponse);
    }

    public ExerciseResponse createExercise(Exercise exercise) {
        Exercise savedExercise = exerciseRepository.save(exercise);
        return new ExerciseResponse(savedExercise);
    }

    public Optional<ExerciseResponse> updateExercise(Integer id, Exercise exerciseDetails) {
        return exerciseRepository.findById(id).map(existingExercise -> {
            existingExercise.setName(exerciseDetails.getName());
            existingExercise.setForce(exerciseDetails.getForce());
            existingExercise.setLevel(exerciseDetails.getLevel());
            existingExercise.setMechanic(exerciseDetails.getMechanic());
            existingExercise.setEquipment(exerciseDetails.getEquipment());
            existingExercise.setCategory(exerciseDetails.getCategory());
            existingExercise.setMetValue(exerciseDetails.getMetValue());
            existingExercise.setPrimaryMuscles(exerciseDetails.getPrimaryMuscles());
            existingExercise.setSecondaryMuscles(exerciseDetails.getSecondaryMuscles());
            existingExercise.setInstructions(exerciseDetails.getInstructions());
            existingExercise.setImages(exerciseDetails.getImages());

            Exercise updatedExercise = exerciseRepository.save(existingExercise);
            return new ExerciseResponse(updatedExercise);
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