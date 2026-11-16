package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.WeightEntryRequest;
import com.csc450.fitnessapp.dto.WeightEntryResponse;
import com.csc450.fitnessapp.model.WeightEntry;
import com.csc450.fitnessapp.repository.WeightEntryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class WeightEntryService {

    private final WeightEntryRepository weightEntryRepository;

    public WeightEntryService(WeightEntryRepository weightEntryRepository) {
        this.weightEntryRepository = weightEntryRepository;
    }

    @Transactional
    public WeightEntryResponse logWeight(WeightEntryRequest request) {
        LocalDate today = LocalDate.now();

        WeightEntry.WeightEntryId id = new WeightEntry.WeightEntryId(today, request.getUserId());
        WeightEntry weightEntry = new WeightEntry(id, request.getWeightKg());

        WeightEntry savedEntry = weightEntryRepository.save(weightEntry);
        return new WeightEntryResponse(savedEntry);
    }

    @Transactional(readOnly = true)
    public List<WeightEntryResponse> getAllWeightEntry(Integer userId) {
        return weightEntryRepository.findByIdUserIdOrderByIdEntryDateDesc(userId)
                .stream()
                .map(WeightEntryResponse::new)
                .toList();
    }

    @Transactional(readOnly = true)
    public WeightEntryResponse getLatestWeightEntry(Integer userId) {
        return weightEntryRepository.findByIdUserIdOrderByIdEntryDateDesc(userId)
                .stream()
                .findFirst()
                .map(WeightEntryResponse::new)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "No weight entries found for user " + userId));
    }

    @Transactional
    public WeightEntryResponse updateWeightEntry(Integer userId, LocalDate entryDate, WeightEntryRequest request) {
        WeightEntry.WeightEntryId id = new WeightEntry.WeightEntryId(entryDate, userId);
        WeightEntry existingEntry = weightEntryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Weight entry not found for user " + userId + " on " + entryDate));

        if (request.getWeightKg() != null) {
            existingEntry.setWeightKg(request.getWeightKg());
        }

        WeightEntry updatedEntry = weightEntryRepository.save(existingEntry);
        return new WeightEntryResponse(updatedEntry);
    }

    @Transactional
    public void deleteWeightEntry(Integer userId, LocalDate entryDate) {
        WeightEntry.WeightEntryId id = new WeightEntry.WeightEntryId(entryDate, userId);
        if (!weightEntryRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Weight entry not found for user " + userId + " on " + entryDate);
        }
        weightEntryRepository.deleteById(id);
    }
}