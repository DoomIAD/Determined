package com.csc450.fitnessapp.dto;

import com.csc450.fitnessapp.model.Exercise;
import com.csc450.fitnessapp.model.WorkoutExercise;
import java.util.List;

public class WorkoutExerciseResponse {

    private int workoutId;
    private int exerciseId;
    private String name;
    private String force;
    private String level;
    private String mechanic;
    private String equipment;
    private String category;
    private Double metValue;
    private List<String> primaryMuscles;
    private List<String> secondaryMuscles;
    private List<String> instructions;
    private List<String> images;
    private Integer sortOrder;
    private Integer setsTarget;
    private Integer repsTarget;


    public WorkoutExerciseResponse(WorkoutExercise workoutExercise) {
        this.workoutId = workoutExercise.getWorkoutId(); 
        
        Exercise exercise = workoutExercise.getExercise();
        if (exercise != null) {
            this.exerciseId = exercise.getExerciseId();
            this.name = exercise.getName();
            this.force = exercise.getForce();
            this.level = exercise.getLevel();
            this.mechanic = exercise.getMechanic();
            this.equipment = exercise.getEquipment();
            this.category = exercise.getCategory();
            this.metValue = exercise.getMetValue();
            this.primaryMuscles = exercise.getPrimaryMuscles();
            this.secondaryMuscles = exercise.getSecondaryMuscles();
            this.instructions = exercise.getInstructions();
            this.images = exercise.getImages();
        }

        this.sortOrder = workoutExercise.getSortOrder();
        this.setsTarget = workoutExercise.getSetsTarget();
        this.repsTarget = workoutExercise.getRepsTarget();
    }
    
    public WorkoutExerciseResponse(WorkoutExercise workoutExercise, Exercise exercise) {
        this.workoutId = workoutExercise.getWorkoutId();
        this.exerciseId = exercise.getExerciseId();
        this.name = exercise.getName();
        this.force = exercise.getForce();
        this.level = exercise.getLevel();
        this.mechanic = exercise.getMechanic();
        this.equipment = exercise.getEquipment();
        this.category = exercise.getCategory();
        this.metValue = exercise.getMetValue();
        this.primaryMuscles = exercise.getPrimaryMuscles(); 
        this.secondaryMuscles = exercise.getSecondaryMuscles();
        this.instructions = exercise.getInstructions();
        this.images = exercise.getImages();
        
        this.sortOrder = workoutExercise.getSortOrder();
        this.setsTarget = workoutExercise.getSetsTarget();
        this.repsTarget = workoutExercise.getRepsTarget();
    }

    // Getters
    public int getWorkoutId() { return workoutId; }
    public int getExerciseId() { return exerciseId; }
    public String getName() { return name; }
    public String getForce() { return force; }
    public String getLevel() { return level; }
    public String getMechanic() { return mechanic; }
    public String getEquipment() { return equipment; }
    public String getCategory() { return category; }
    public Double getMetValue() { return metValue; }
    public List<String> getPrimaryMuscles() { return primaryMuscles; }
    public List<String> getSecondaryMuscles() { return secondaryMuscles; }
    public List<String> getInstructions() { return instructions; }
    public List<String> getImages() { return images; }
    public Integer getSortOrder() { return sortOrder; }
    public Integer getSetsTarget() { return setsTarget; }
    public Integer getRepsTarget() { return repsTarget; }
}