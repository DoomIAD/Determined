package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.WeightEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WeightEntryRepository extends JpaRepository<WeightEntry, WeightEntry.WeightEntryId> {

    List<WeightEntry> findByIdUserIdOrderByIdEntryDateDesc(Integer userId);
}