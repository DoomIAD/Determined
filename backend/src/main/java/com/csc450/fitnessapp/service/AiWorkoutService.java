package com.csc450.fitnessapp.service;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.csc450.fitnessapp.dto.AiWorkoutRequest;
import com.csc450.fitnessapp.dto.AiWorkoutResponse;
import com.csc450.fitnessapp.model.Exercise;
import com.csc450.fitnessapp.repository.ExerciseRepository;

import tools.jackson.databind.ObjectMapper;

@Service
public class AiWorkoutService {

    private final GeminiService geminiService;
    private final ExerciseRepository exerciseRepository;
    private final ObjectMapper objectMapper;

    public AiWorkoutService(
            GeminiService geminiService,
            ExerciseRepository exerciseRepository,
            ObjectMapper objectMapper
    ) {
        this.geminiService = geminiService;
        this.exerciseRepository = exerciseRepository;
        this.objectMapper = objectMapper;
    }

    public AiWorkoutResponse generateWorkoutPlan(
            AiWorkoutRequest request
    ) {
        // Retrieve exercises from the existing MySQL database.
        List<Exercise> exercises = exerciseRepository.findAll();

        if (exercises.isEmpty()) {
            throw new IllegalStateException(
                    "No exercises are available."
            );
        }

        // Build the catalog that Gemini can select from.
        String exerciseCatalog = exercises.stream()
                .map(exercise -> String.format(
                        "ID: %d, Name: %s, Category: %s, Level: %s, Primary Muscles: %s, Secondary Muscles: %s, Equipment: %s",
                        exercise.getExerciseId(),
                        exercise.getName(),
                        exercise.getCategory(),
                        exercise.getLevel(),
                        exercise.getPrimaryMuscles() != null ? String.join(", ", exercise.getPrimaryMuscles()) : "None",
                        exercise.getSecondaryMuscles() != null ? String.join(", ", exercise.getSecondaryMuscles()) : "None",
                        exercise.getEquipment()
                ))
                .collect(Collectors.joining("\n"));

        String prompt = """
                You are a fitness workout planning assistant.

                Create a workout schedule using the information below.

                Goal: %s
                Experience level: %s
                Workout days per week: %d
                Session duration: %d minutes
                Available equipment: %s
                Physical limitations: %s

                AVAILABLE EXERCISES:
                %s

                RULES:
                - Use ONLY exercises from the available exercise list.
                - Use the exact exercise IDs provided.
                - Select exercises compatible with the user's equipment.
                - Respect the user's stated physical limitations.
                - Generate exactly %d workouts.
                - Use distinct days of the week.
                - Keep the plan appropriate for the experience level.
                - Avoid unnecessarily intense or unsafe programming.
                - Do not repeat an exercise within the same workout.
                - Use positive integers for sets, reps and sort order.
                - Return ONLY valid JSON.
                - Do not include Markdown or code fences.

                Return JSON in exactly this structure:

                {
                  "planName": "Program name",
                  "workouts": [
                    {
                      "dayOfWeek": "Monday",
                      "workoutName": "Workout name",
                      "exercises": [
                        {
                          "exerciseId": 9001,
                          "setsTarget": 3,
                          "repsTarget": 10,
                          "sortOrder": 1
                        }
                      ]
                    }
                  ]
                }
                """.formatted(
                request.goal(),
                request.experienceLevel(),
                request.daysPerWeek(),
                request.sessionMinutes(),
                request.availableEquipment(),
                request.limitations() == null
                        ? List.of()
                        : request.limitations(),
                exerciseCatalog,
                request.daysPerWeek()
        );

        // Call the existing Gemini integration.
        String response = geminiService.generate(prompt);

        // Remove Markdown fences if Gemini includes them.
        String json = response.trim();

        if (json.startsWith("```")) {
            json = json.replaceFirst("^```(?:json)?\\s*", "")
                    .replaceFirst("\\s*```$", "")
                    .trim();
        }

        // Convert the JSON into our response DTO.
        AiWorkoutResponse plan;

        try {
            plan = objectMapper.readValue(
                    json,
                    AiWorkoutResponse.class
            );
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Gemini returned an invalid workout plan.",
                    e
            );
        }

        validatePlan(plan, exercises, request.daysPerWeek());

        return plan;
    }

    private void validatePlan(
            AiWorkoutResponse plan,
            List<Exercise> exercises,
            int requestedDays
    ) {
        if (plan == null
                || plan.planName() == null
                || plan.planName().isBlank()
                || plan.workouts() == null
                || plan.workouts().size() != requestedDays) {

            throw new IllegalStateException(
                    "Gemini returned an incomplete workout schedule."
            );
        }

        Set<Integer> validExerciseIds = exercises.stream()
                .map(Exercise::getExerciseId)
                .collect(Collectors.toSet());

        Set<String> scheduledDays = new HashSet<>();

        Set<String> validDays = Set.of(
                "monday", "tuesday", "wednesday",
                "thursday", "friday", "saturday", "sunday"
        );

        for (AiWorkoutResponse.PlannedWorkout workout
                : plan.workouts()) {

            if (workout == null
                    || workout.dayOfWeek() == null
                    || !validDays.contains(
                    workout.dayOfWeek().toLowerCase()
            )
                    || !scheduledDays.add(
                    workout.dayOfWeek().toLowerCase()
            )
                    || workout.workoutName() == null
                    || workout.workoutName().isBlank()
                    || workout.exercises() == null
                    || workout.exercises().isEmpty()) {

                throw new IllegalStateException(
                        "Gemini returned an invalid workout."
                );
            }

            Set<Integer> usedExerciseIds = new HashSet<>();
            Set<Integer> usedSortOrders = new HashSet<>();

            for (AiWorkoutResponse.PlannedExercise exercise
                    : workout.exercises()) {

                if (exercise == null
                        || exercise.exerciseId() == null
                        || !validExerciseIds.contains(
                        exercise.exerciseId()
                )
                        || !usedExerciseIds.add(
                        exercise.exerciseId()
                )
                        || exercise.setsTarget() == null
                        || exercise.setsTarget() < 1
                        || exercise.setsTarget() > 10
                        || exercise.repsTarget() == null
                        || exercise.repsTarget() < 1
                        || exercise.repsTarget() > 100
                        || exercise.sortOrder() == null
                        || exercise.sortOrder() < 1
                        || !usedSortOrders.add(
                        exercise.sortOrder()
                )) {

                    throw new IllegalStateException(
                            "Gemini returned invalid exercise data."
                    );
                }
            }
        }
    }
}