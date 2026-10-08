package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.model.Exercise;
import com.csc450.fitnessapp.service.ExerciseService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exercises")
@CrossOrigin(origins = "*")
public class ExerciseController {

    private final ExerciseService exerciseService;


    public ExerciseController(ExerciseService exerciseService) {
        this.exerciseService = exerciseService;
    }

    // get all exercises, with optional filtering by category or search term
    @GetMapping("/GetAllExercises")
    public ResponseEntity<List<Exercise>> getAllExercises(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String search) {

        if (category != null && !category.isBlank()) {
            return ResponseEntity.ok(exerciseService.getExercisesByCategory(category));
        }
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(exerciseService.searchExercisesByName(search));
        }

        return ResponseEntity.ok(exerciseService.getAllExercises());
    }

    // get a single exercise by its ID
    @GetMapping("/GetExerciseById/exercises/{id}")
    public ResponseEntity<Exercise> getExerciseById(@PathVariable Integer id) {
        return exerciseService.getExerciseById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // create new exercise
    @PostMapping("/CreateExercise")
    public ResponseEntity<Exercise> createExercise(@RequestBody Exercise exercise) {
        Exercise createdExercise = exerciseService.createExercise(exercise);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdExercise);
    }

    // update an existing exercise
    @PutMapping("/UpdateExercise/exercises/{id}")
    public ResponseEntity<Exercise> updateExercise(@PathVariable Integer id, @RequestBody Exercise exerciseDetails) {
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