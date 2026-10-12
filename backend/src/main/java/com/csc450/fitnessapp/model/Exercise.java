package com.csc450.fitnessapp.model;

import com.csc450.fitnessapp.util.JsonStringListConverter;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "exercises")
public class Exercise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "exercise_id")
    private Integer exerciseId;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "`force`")
    private String force;

    @Column(name = "level")
    private String level;

    @Column(name = "mechanic")
    private String mechanic;

    @Column(name = "equipment")
    private String equipment;

    @Column(name = "category")
    private String category;

    @Column(name = "met_value", precision = 3, scale = 1)
    private BigDecimal metValue;


    @Convert(converter = JsonStringListConverter.class)
    @Column(name = "primary_muscles", columnDefinition = "json")
    private List<String> primaryMuscles = new ArrayList<>();

    @Convert(converter = JsonStringListConverter.class)
    @Column(name = "secondary_muscles", columnDefinition = "json")
    private List<String> secondaryMuscles = new ArrayList<>();

    @Convert(converter = JsonStringListConverter.class)
    @Column(name = "instructions", columnDefinition = "json")
    private List<String> instructions = new ArrayList<>();

    @Convert(converter = JsonStringListConverter.class)
    @Column(name = "images", columnDefinition = "json")
    private List<String> images = new ArrayList<>();

    public Exercise() {
    }

    public Exercise(String name, String force, String level, String mechanic, String equipment, 
                    String category, BigDecimal metValue, 
                    List<String> primaryMuscles, List<String> secondaryMuscles, 
                    List<String> instructions, List<String> images) {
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