package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.dto.ScheduleResponse;
import com.csc450.fitnessapp.dto.WorkoutExerciseRequest;
import com.csc450.fitnessapp.dto.WorkoutExerciseResponse;
import com.csc450.fitnessapp.dto.WorkoutExerciseUpdateRequest;
import com.csc450.fitnessapp.dto.WorkoutRequest;
import com.csc450.fitnessapp.dto.WorkoutResponse;
import com.csc450.fitnessapp.dto.WorkoutSetRequest;
import com.csc450.fitnessapp.dto.WorkoutSetResponse;
import com.csc450.fitnessapp.dto.WorkoutSetUpdateRequest;
import com.csc450.fitnessapp.dto.WorkoutUpdateRequest;
import com.csc450.fitnessapp.dto.WorkoutWithExercisesRequest;
import com.csc450.fitnessapp.model.Schedule;
import com.csc450.fitnessapp.model.Workout;
import com.csc450.fitnessapp.service.ScheduleService;
import com.csc450.fitnessapp.service.WorkoutExerciseService;
import com.csc450.fitnessapp.service.WorkoutSetService;

import jakarta.validation.Valid;

import com.csc450.fitnessapp.service.WorkoutService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workout")
@CrossOrigin(origins = "*")
public class WorkoutController {

    private final WorkoutService workoutService;
    // private final ScheduledExecutorService workoutExerciseService;
    private final WorkoutExerciseService workoutExerciseService;
    private final WorkoutSetService workoutSetService;
    private final ScheduleService scheduleService;

    // Inject both services via constructor
    public WorkoutController(WorkoutService workoutService, WorkoutExerciseService workoutExerciseService,
            WorkoutSetService workoutSetService, ScheduleService scheduleService) {
        this.workoutService = workoutService;
        this.workoutExerciseService = workoutExerciseService;
        this.workoutSetService = workoutSetService;
        this.scheduleService = scheduleService;
    }

    // Return all workouts
    @GetMapping("/GetWorkoutsByUserID/users/{userId}")
    public List<WorkoutResponse> getWorkoutsByUserId(@PathVariable int userId) {
        return workoutService.getWorkoutsByUserId(userId);
    }

    // Get a single workout for user
    @GetMapping("/GetWorkoutsByUserIDAndWorkoutID/users/{userId}/workouts/{workoutId}")
    public ResponseEntity<WorkoutResponse> getWorkoutByIdAndUserId(
            @PathVariable int workoutId,
            @PathVariable int userId) {

        Workout workout = workoutService.getWorkoutByWorkoutIdAndUserId(workoutId, userId);
        if (workout != null) {
            return ResponseEntity.ok(new WorkoutResponse(workout));
        }
        return ResponseEntity.notFound().build();
    }

    // Get exercises in a workout
    @GetMapping("/GetAllExerciseInWorkout/workouts/{workoutId}")
    public ResponseEntity<List<WorkoutExerciseResponse>> getExercisesByWorkoutId(
            @PathVariable Integer workoutId) {
        return ResponseEntity.ok(workoutExerciseService.getExercisesByWorkoutId(workoutId));
    }

    // Get a single specific workout
    @GetMapping("/GetSpecificExerciseInWorkout/workouts/{workoutId}/exercises/{exerciseId}")
    public ResponseEntity<WorkoutExerciseResponse> getWorkoutExercise(
            @PathVariable Integer workoutId,
            @PathVariable Integer exerciseId) {
        WorkoutExerciseResponse response = workoutExerciseService.getWorkoutExercise(workoutId, exerciseId);
        return ResponseEntity.ok(response);
    }

    // Get sets
    @GetMapping("/GetAllSetInWorkoutExercise/workouts/{workoutId}/exercises/{exerciseId}")
    public ResponseEntity<List<WorkoutSetResponse>> getWorkoutSets(
            @PathVariable Integer workoutId,
            @PathVariable Integer exerciseId) {
        List<WorkoutSetResponse> sets = workoutSetService.getSetsByWorkoutAndExercise(workoutId, exerciseId);
        return ResponseEntity.ok(sets);
    }

    // Create new workout
    @PostMapping("/AddNewWorkout")
    public ResponseEntity<WorkoutResponse> createWorkout(@RequestBody WorkoutRequest workout) {
        WorkoutResponse createdWorkout = workoutService.createWorkout(workout);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdWorkout);
    }

    // Create a new workout with exercises on top
    @PostMapping("/AddNewWorkoutWithExercises")
    public ResponseEntity<WorkoutResponse> createWorkoutWithExercises(
            @RequestBody WorkoutWithExercisesRequest request) {

        WorkoutResponse response = workoutService.createWorkoutWithExercises(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Create a new record in workout exercise
    @PostMapping("/AddNewExerciseToWorkout")
    public ResponseEntity<WorkoutExerciseResponse> addExerciseToWorkout(
            @RequestBody WorkoutExerciseRequest request) {
        WorkoutExerciseResponse response = workoutExerciseService.addExerciseToWorkout(request.getWorkoutId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Create a new record in workout set
    @PostMapping("/AddNewSetToWorkoutExercise")
    public ResponseEntity<WorkoutSetResponse> addSetToWorkoutExercise(
            @RequestBody WorkoutSetRequest request) {
        WorkoutSetResponse response = workoutSetService.createWorkoutSet(
                request.getWorkoutId(),
                request.getExerciseId(),
                request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // create a new schedule
    @PostMapping("/CreateSchedule")
    public ResponseEntity<ScheduleResponse> createSchedule(@RequestBody Schedule schedule) {
        schedule.setScheduleId(null);
        ScheduleResponse response = scheduleService.createSchedule(schedule);
        return ResponseEntity.ok(response);
    }

    // Edit existing workout
    @PutMapping("/UpdateWorkout/workouts/{workoutId}")
    public ResponseEntity<WorkoutResponse> updateWorkout(
            @PathVariable int workoutId,
            @Valid @RequestBody WorkoutUpdateRequest request) {
        WorkoutResponse response = workoutService.updateWorkout(workoutId, request);
        return ResponseEntity.ok(response);
    }

    // Edit existing workout exercise
    @PutMapping("/UpdateWorkoutExercise/workouts/{workoutId}/exercises/{exerciseId}")
    public ResponseEntity<WorkoutExerciseResponse> updateWorkoutExercise(
            @PathVariable int workoutId,
            @PathVariable int exerciseId,
            @Valid @RequestBody WorkoutExerciseUpdateRequest request) {
        WorkoutExerciseResponse response = workoutExerciseService.updateWorkoutExercise(workoutId, exerciseId, request);
        return ResponseEntity.ok(response);
    }

    // Edit existing workout exercise sort order
    @PutMapping("/UpdateWorkoutExerciseSortOrder/workouts/{workoutId}/exercises/{exerciseId}/sort/{sortOrder}")
    public ResponseEntity<WorkoutExerciseResponse> updateWorkoutExerciseSortOrder(
            @PathVariable int workoutId,
            @PathVariable int exerciseId,
            @PathVariable int sortOrder) {
        WorkoutExerciseResponse response = workoutExerciseService.updateWorkoutExerciseSortOrder(workoutId, exerciseId,
                sortOrder);
        return ResponseEntity.ok(response);
    }

    // Edit workout sets weights and reps
    @PutMapping("/UpdateWorkoutSets/sets/{setId}")
    public ResponseEntity<WorkoutSetResponse> updateWorkoutSet(
            @PathVariable int setId,
            @Valid @RequestBody WorkoutSetUpdateRequest request) {
        WorkoutSetResponse response = workoutSetService.updateWorkoutSet(setId, request);
        return ResponseEntity.ok(response);
    }

    // Edit workout sets to mark it as complete
    @PutMapping("/MarkWorkoutSetComplete/sets/{setId}/complete")
    public ResponseEntity<WorkoutSetResponse> markWorkoutSetComplete(
            @PathVariable int setId,
            @RequestParam(defaultValue = "true") boolean completed) {
        WorkoutSetResponse response = workoutSetService.markWorkoutSetComplete(setId, completed);
        return ResponseEntity.ok(response);
    }

    // Edit a schedule
    @PutMapping("/EditSchedule")
    public ResponseEntity<ScheduleResponse> editSchedule(
            @RequestBody Schedule updatedDetails) {

        int scheduleId = updatedDetails.getScheduleId();

        ScheduleResponse response = scheduleService.updateSchedule(scheduleId, updatedDetails);
        return ResponseEntity.ok(response);
    }

    // Delete a workout
    @DeleteMapping("/DeleteWorkout/workouts/{workoutId}")
    public ResponseEntity<Void> deleteWorkout(@PathVariable int workoutId) {
        workoutService.deleteWorkout(workoutId);
        return ResponseEntity.noContent().build();
    }

    // Delete a workout Exercise
    @DeleteMapping("/DeleteExerciseInWorkout/workouts/{workoutId}/exercises/{exerciseId}")
    public ResponseEntity<Void> deleteWorkoutExercise(
            @PathVariable Integer workoutId,
            @PathVariable Integer exerciseId) {
        workoutExerciseService.deleteWorkoutExercise(workoutId, exerciseId);
        return ResponseEntity.noContent().build();
    }

    // Delete a set form workout exercise
    @DeleteMapping("/DeleteSetInWorkoutExercise/workoutsets/{workoutSetId}")
    public ResponseEntity<Void> deleteWorkoutSet(@PathVariable Integer workoutSetId) {
        workoutSetService.deleteWorkoutSet(workoutSetId);
        return ResponseEntity.noContent().build();
    }

    // Delete a schedule
    @DeleteMapping("/DeleteSchedule/{scheduleId}")
    public ResponseEntity<Void> deleteSchedule(
            @PathVariable int scheduleId) {
        scheduleService.deleteSchedule(scheduleId);
        return ResponseEntity.ok().build();
    }

}