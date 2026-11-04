package com.csc450.fitnessapp.dto;

import com.csc450.fitnessapp.model.Exercise;

import java.math.BigDecimal;
import java.util.List;

public class ExerciseResponse {

    private Integer exerciseId;
    private String name;
    private String force;
    private String level;
    private String mechanic;
    private String equipment;
    private String category;
    private BigDecimal metValue;
    private List<String> primaryMuscles;
    private List<String> secondaryMuscles;
    private List<String> instructions;
    private List<String> images;

    public ExerciseResponse() {
    }

    public ExerciseResponse(Integer exerciseId, String name, String force, String level, 
                               String mechanic, String equipment, String category, 
                               BigDecimal metValue,
                               List<String> primaryMuscles, List<String> secondaryMuscles, 
                               List<String> instructions, List<String> images) {
        this.exerciseId = exerciseId;
        this.name = name;
        this.force = force;
        this.level = level;
        this.mechanic = mechanic;
        this.equipment = equipment;
        this.category = category;
        this.metValue = metValue;
        this.primaryMuscles = primaryMuscles;
        this.secondaryMuscles = secondaryMuscles;
        this.instructions = instructions;
        this.images = images;
    }

    //  constructor to instantiate directly from an Exercise entity
    public ExerciseResponse(Exercise exercise) {
        if (exercise != null) {
            this.exerciseId = exercise.getExerciseId();
            this.name = exercise.getName();
            this.force = exercise.getForce();
            this.level = exercise.getLevel();
            this.mechanic = exercise.getMechanic();
            this.equipment = exercise.getEquipment();
            this.category = exercise.getCategory();
            this.metValue = exercise.getMetValue() != null ? BigDecimal.valueOf(exercise.getMetValue()) : null;
            this.primaryMuscles = exercise.getPrimaryMuscles();
            this.secondaryMuscles = exercise.getSecondaryMuscles();
            this.instructions = exercise.getInstructions();
            this.images = exercise.getImages();
        }
    }

    public Integer getExerciseId() {
        return exerciseId;
    }

    public void setExerciseId(Integer exerciseId) {
        this.exerciseId = exerciseId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getForce() {
        return force;
    }

    public void setForce(String force) {
        this.force = force;
    }

    public String getLevel() {
        return level;
    }

    public void setLevel(String level) {
        this.level = level;
    }

    public String getMechanic() {
        return mechanic;
    }

    public void setMechanic(String mechanic) {
        this.mechanic = mechanic;
    }

    public String getEquipment() {
        return equipment;
    }

    public void setEquipment(String equipment) {
        this.equipment = equipment;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public BigDecimal getMetValue() {
        return metValue;
    }

    public void setMetValue(BigDecimal metValue) {
        this.metValue = metValue;
    }

    public List<String> getPrimaryMuscles() {
        return primaryMuscles;
    }

    public void setPrimaryMuscles(List<String> primaryMuscles) {
        this.primaryMuscles = primaryMuscles;
    }

    public List<String> getSecondaryMuscles() {
        return secondaryMuscles;
    }

    public void setSecondaryMuscles(List<String> secondaryMuscles) {
        this.secondaryMuscles = secondaryMuscles;
    }

    public List<String> getInstructions() {
        return instructions;
    }

    public void setInstructions(List<String> instructions) {
        this.instructions = instructions;
    }

    public List<String> getImages() {
        return images;
    }

    public void setImages(List<String> images) {
        this.images = images;
    }
}