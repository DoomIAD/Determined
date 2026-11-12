package com.csc450.fitnessapp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class UserAttributeResponse {
    private Integer userId;
    private LocalDate birthdate;
    private String gender;
    private BigDecimal heightCm;
    private BigDecimal weightKg;
    private BigDecimal neckCircumference;
    private BigDecimal waistCircumference;
    private BigDecimal goalWeight;

    public UserAttributeResponse(Integer userId, LocalDate birthdate, String gender,
            BigDecimal heightCm, BigDecimal weightKg, BigDecimal neckCircumference,
            BigDecimal waistCircumference, BigDecimal goalWeight) {
        this.userId = userId;
        this.birthdate = birthdate;
        this.gender = gender;
        this.heightCm = heightCm;
        this.weightKg = weightKg;
        this.neckCircumference = neckCircumference;
        this.waistCircumference = waistCircumference;
        this.goalWeight = goalWeight;
    }

    // Getters
    public Integer getUserId() {
        return userId;
    }

    public LocalDate getBirthdate() {
        return birthdate;
    }

    public String getGender() {
        return gender;
    }

    public BigDecimal getHeightCm() {
        return heightCm;
    }

    public BigDecimal getWeightKg() {
        return weightKg;
    }

    public BigDecimal getNeckCircumference() {
        return neckCircumference;
    }

    public BigDecimal getWaistCircumference() {
        return waistCircumference;
    }

    public BigDecimal getGoalWeight() {
        return goalWeight;
    }
}