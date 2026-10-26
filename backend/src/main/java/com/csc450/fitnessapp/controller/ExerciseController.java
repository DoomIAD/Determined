package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.model.Exercise;
import com.csc450.fitnessapp.service.ExerciseService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.csc450.fitnessapp.dto.ExerciseResponse;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@RestController
@RequestMapping("/api/exercises")
@CrossOrigin(origins = "*")
public class ExerciseController {

    private final ExerciseService exerciseService;

    public ExerciseController(ExerciseService exerciseService) {
        this.exerciseService = exerciseService;
    }

    // get all exercises, with optional filtering by category or search term
    // pagination and sorting are also supported
    @GetMapping("/GetAllExercises")
    public ResponseEntity<Page<ExerciseResponse>> getAllExercises(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String force,
            @RequestParam(required = false) String mechanic,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "exerciseId") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        // determine sort direction based on the provided parameter
        Sort.Direction sortDirection = direction.equalsIgnoreCase("desc") || direction.equalsIgnoreCase("dsc")
                ? Sort.Direction.DESC
                : Sort.Direction.ASC;

        Pageable pageable = PageRequest.of(page, size, Sort.by(sortDirection, sortBy));

        // search for exercises base on fil
        Page<ExerciseResponse> exercises = exerciseService.getFilteredExercises(
                category, search, level, force, mechanic, pageable
        );

        return ResponseEntity.ok(exercises);
    }

    // get a single exercise by its ID
    @GetMapping("/GetExerciseById/exercises/{id}")
    public ResponseEntity<ExerciseResponse> getExerciseById(@PathVariable Integer id) {
        return exerciseService.getExerciseById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // create new exercise
    @PostMapping("/CreateExercise")
    public ResponseEntity<ExerciseResponse> createExercise(@RequestBody Exercise exercise) {
        ExerciseResponse createdExercise = exerciseService.createExercise(exercise);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdExercise);
    }

    // update an existing exercise
    @PutMapping("/UpdateExercise/exercises/{id}")
    public ResponseEntity<ExerciseResponse> updateExercise(@PathVariable Integer id,
            @RequestBody Exercise exerciseDetails) {
        return exerciseService.updateExercise(id, exerciseDetails)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // delete an exercise by its ID
    @DeleteMapping("/DeleteExercise/exercises/{id}")
    public ResponseEntity<Void> deleteExercise(@PathVariable Integer id) {
        if (exerciseService.deleteExercise(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}