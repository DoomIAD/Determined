package com.csc450.fitnessapp.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Objects;

@Entity
@Table(name = "weight_entries")
public class WeightEntry {

    @EmbeddedId
    private WeightEntryId id;

    @Column(name = "weight_kg", nullable = false, precision = 5, scale = 2)
    private BigDecimal weightKg;

    public WeightEntry() {}

    public WeightEntry(WeightEntryId id, BigDecimal weightKg) {
        this.id = id;
        this.weightKg = weightKg;
    }

    public WeightEntryId getId() {
        return id;
    }

    public void setId(WeightEntryId id) {
        this.id = id;
    }

    public BigDecimal getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(BigDecimal weightKg) {
        this.weightKg = weightKg;
    }

    // Primary key class for composite pk
    @Embeddable
    public static class WeightEntryId implements Serializable {

        @Column(name = "entry_date")
        private LocalDate entryDate;

        @Column(name = "user_id")
        private Integer userId;

        public WeightEntryId() {}

        public WeightEntryId(LocalDate entryDate, Integer userId) {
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

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (o == null || getClass() != o.getClass()) return false;
            WeightEntryId that = (WeightEntryId) o;
            return Objects.equals(entryDate, that.entryDate) && Objects.equals(userId, that.userId);
        }

        @Override
        public int hashCode() {
            return Objects.hash(entryDate, userId);
        }
    }
}