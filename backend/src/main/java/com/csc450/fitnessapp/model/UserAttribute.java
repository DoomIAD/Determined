package com.csc450.fitnessapp.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "user_attributes")
public class UserAttribute {

    @Id
    @Column(name = "user_id")
    private Integer userId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    private LocalDate birthdate;

    @Column(length = 20)
    private String gender;

    @Column(name = "height_cm", precision = 5, scale = 2)
    private BigDecimal heightCm;

    @Column(name = "weight_kg", precision = 5, scale = 2)
    private BigDecimal weightKg;

    @Column(name = "neck_circumference", precision = 5, scale = 2)
    private BigDecimal neckCircumference;

    @Column(name = "waist_circumference", precision = 5, scale = 2)
    private BigDecimal waistCircumference;

    @Column(name = "goal_weight", precision = 6, scale = 2)
    private BigDecimal goalWeight;

    public UserAttribute() {
    }

    public UserAttribute(User user, LocalDate birthdate, String gender, BigDecimal heightCm, BigDecimal weightKg,
            BigDecimal neckCircumference, BigDecimal waistCircumference, BigDecimal goalWeight) {
        this.user = user;
        this.birthdate = birthdate;
        this.gender = gender;
        this.heightCm = heightCm;
        this.weightKg = weightKg;
        this.neckCircumference = neckCircumference;
        this.waistCircumference = waistCircumference;
        this.goalWeight = goalWeight;
    }

    // Getters and Setters
    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public LocalDate getBirthdate() {
        return birthdate;
    }

    public void setBirthdate(LocalDate birthdate) {
        this.birthdate = birthdate;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public BigDecimal getHeightCm() {
        return heightCm;
    }

    public void setHeightCm(BigDecimal heightCm) {
        this.heightCm = heightCm;
    }

    public BigDecimal getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(BigDecimal weightKg) {
        this.weightKg = weightKg;
    }


    public BigDecimal getNeckCircumference() {
        return neckCircumference;
    }

    public void setNeckCircumference(BigDecimal neckCircumference) {
        this.neckCircumference = neckCircumference;
    }

    public BigDecimal getWaistCircumference() {
        return waistCircumference;
    }

    public void setWaistCircumference(BigDecimal waistCircumference) {
        this.waistCircumference = waistCircumference;
    }

    public BigDecimal getGoalWeight() {
        return goalWeight;
    }

    public void setGoalWeight(BigDecimal goalWeight) {
        this.goalWeight = goalWeight;
    }
}