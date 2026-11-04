package com.csc450.fitnessapp.dto;

import java.util.List;

public class UserFullSyncResponse {
    private int userId;
    private UserAttributeResponse userAttributes;
    private List<WeightEntryResponse> weightEntries;
    private List<WorkoutWithDetailsDto> workouts;

    public UserFullSyncResponse(int userId, UserAttributeResponse userAttributes,
         List<WeightEntryResponse> weightEntries, List<WorkoutWithDetailsDto> workouts) {
        this.userId = userId;
        this.userAttributes = userAttributes;
        this.weightEntries = weightEntries;
        this.workouts = workouts;
    }

    public int getUserId() { return userId; }
    public UserAttributeResponse getUserAttributes() { return userAttributes; }
    public List<WeightEntryResponse> getWeightEntries() { return weightEntries; }
    public List<WorkoutWithDetailsDto> getWorkouts() { return workouts; }

    public static class WorkoutWithDetailsDto {
        private WorkoutResponse workout;
        private ScheduleResponse schedule;
        private List<ExerciseWithSetsDto> exercises;

        public WorkoutWithDetailsDto(WorkoutResponse workout, ScheduleResponse schedule, List<ExerciseWithSetsDto> exercises) {
            this.workout = workout;
            this.schedule = schedule;
            this.exercises = exercises;
        }

        public WorkoutResponse getWorkout() { return workout; }
        public ScheduleResponse getSchedule() { return schedule; } 
        public List<ExerciseWithSetsDto> getExercises() { return exercises; }
    }

    public static class ExerciseWithSetsDto {
        private WorkoutExerciseResponse exercise;
        private List<WorkoutSetResponse> sets;

        public ExerciseWithSetsDto(WorkoutExerciseResponse exercise, List<WorkoutSetResponse> sets) {
            this.exercise = exercise;
            this.sets = sets;
        }

        public WorkoutExerciseResponse getExercise() { return exercise; }
        public List<WorkoutSetResponse> getSets() { return sets; }
    }
}