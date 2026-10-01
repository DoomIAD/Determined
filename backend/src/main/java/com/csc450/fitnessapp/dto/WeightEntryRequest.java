package com.csc450.fitnessapp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class WeightEntryRequest {

    private LocalDate entryDate;
    private Integer userId;
    private BigDecimal weightKg;

    public WeightEntryRequest() {}

    public WeightEntryRequest(LocalDate entryDate, Integer userId, BigDecimal weightKg) {
        this.entryDate = entryDate;
        this.userId = userId;
        this.weightKg = weightKg;
    }

    public LocalDate getEntryDate() {
        return entryDate;
    }

    public void setEntryDate(LocalDate entryDate) {
        this.entryDate = entryDate;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public BigDecimal getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(BigDecimal weightKg) {
        this.weightKg = weightKg;
    }
}