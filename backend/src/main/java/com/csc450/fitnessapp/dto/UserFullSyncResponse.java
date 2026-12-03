package com.csc450.fitnessapp.dto;

import java.util.List;

public class UserFullSyncResponse {
    private int userId;
    private UserAttributeResponse userAttributes;
    private List<WeightEntryResponse> weightEntries;
    private List<WorkoutWithDetailsDto> workouts;
    private List<ScheduleResponse> schedule;
    public UserFullSyncResponse(int userId, UserAttributeResponse userAttributes,
         List<WeightEntryResponse> weightEntries, List<WorkoutWithDetailsDto> workouts, List<ScheduleResponse> schedule) {
        this.userId = userId;
        this.userAttributes = userAttributes;
        this.weightEntries = weightEntries;
        this.workouts = workouts;
        this.schedule = schedule;
    }

    public int getUserId() { return userId; }
    public UserAttributeResponse getUserAttributes() { return userAttributes; }
    public List<WeightEntryResponse> getWeightEntries() { return weightEntries; }
    public List<ScheduleResponse> getSchedule() { return schedule; } 
    public List<WorkoutWithDetailsDto> getWorkouts() { return workouts; }

    public static class WorkoutWithDetailsDto {
        private WorkoutResponse workout;
        private List<ExerciseWithSetsDto> exercises;

        public WorkoutWithDetailsDto(WorkoutResponse workout, List<ExerciseWithSetsDto> exercises) {
            this.workout = workout;
            this.exercises = exercises;
        }

        public WorkoutResponse getWorkout() { return workout; }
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