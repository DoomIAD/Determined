package com.csc450.fitnessapp.dto;

import java.time.LocalDate;

public class DeleteWeightEntryRequest {
    
    private LocalDate entryDate;
    private Integer userId;

    public DeleteWeightEntryRequest() {}

    public DeleteWeightEntryRequest(LocalDate entryDate, Integer userId) {
        this.entryDate = entryDate;
        this.userId = userId;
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
}
