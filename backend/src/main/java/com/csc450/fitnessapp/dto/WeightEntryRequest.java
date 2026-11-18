package com.csc450.fitnessapp.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class WeightEntryRequest {

    private Integer userId;
    private BigDecimal weightKg;

    public WeightEntryRequest() {}

    public WeightEntryRequest(Integer userId, BigDecimal weightKg) {
        this.userId = userId;
        this.weightKg = weightKg;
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