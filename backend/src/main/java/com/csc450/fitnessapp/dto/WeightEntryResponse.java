package com.csc450.fitnessapp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.csc450.fitnessapp.model.WeightEntry;

public class WeightEntryResponse {

    private LocalDate entryDate;
    private Integer userId;
    private BigDecimal weightKg;

    public WeightEntryResponse() {
    }

    public WeightEntryResponse(WeightEntry entity) {
        if (entity != null && entity.getId() != null) {
            this.entryDate = entity.getId().getEntryDate();
            this.userId = entity.getId().getUserId();
        }
        if (entity != null) {
            this.weightKg = entity.getWeightKg();
        }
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