package com.csc450.fitnessapp.dto;

import java.util.List;

public record AiWorkoutResponse(
        String planName,
        List<PlannedWorkout> workouts
) {

    public record PlannedWorkout(
            String dayOfWeek,
            String workoutName,
            List<PlannedExercise> exercises
    ) {
    }

    public record PlannedExercise(
            Integer exerciseId,
            Integer setsTarget,
            Integer repsTarget,
            Integer sortOrder
    ) {
    }
}