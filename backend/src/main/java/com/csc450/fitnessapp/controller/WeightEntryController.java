package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.dto.DeleteWeightEntryRequest;
import com.csc450.fitnessapp.dto.WeightEntryRequest;
import com.csc450.fitnessapp.dto.WeightEntryResponse;
import com.csc450.fitnessapp.service.WeightEntryService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/weight-entries")
@CrossOrigin(origins = "*")
public class WeightEntryController {

    private final WeightEntryService weightEntryService;

    public WeightEntryController(WeightEntryService weightEntryService) {
        this.weightEntryService = weightEntryService;
    }

    // Get weight history for a specific user
    @GetMapping("/GetUserWeightHistory/user/{userId}")
    public ResponseEntity<List<WeightEntryResponse>> getAllWeightEntry(@PathVariable Integer userId) {
        List<WeightEntryResponse> history = weightEntryService.getAllWeightEntry(userId);
        return ResponseEntity.ok(history);
    }

    // Get latest entry of user
    @GetMapping("/GetUserLatestEntry/user/{userId}/latest")
    public ResponseEntity<WeightEntryResponse> getLatestWeightEntry(@PathVariable Integer userId) {
        WeightEntryResponse latestEntry = weightEntryService.getLatestWeightEntry(userId);
        return ResponseEntity.ok(latestEntry);
    }

    // Log a new weight entry
    @PostMapping("/LogWeight")
    public ResponseEntity<WeightEntryResponse> logWeight(@RequestBody WeightEntryRequest request) {
        WeightEntryResponse response = weightEntryService.logWeight(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Modify an existing weight entry
    @PutMapping("/UpdateWeightEntry")
    public ResponseEntity<WeightEntryResponse> updateWeightEntry(
            @RequestBody WeightEntryRequest request) {
        WeightEntryResponse response = weightEntryService.updateWeightEntry(request.getUserId(), request.getEntryDate(),
                request);
        return ResponseEntity.ok(response);
    }

    // Delete a weight entry
    @DeleteMapping("/DeleteWeightEntry/user/{userId}/date/{entryDate}")
    public ResponseEntity<Void> deleteWeightEntry(
            @RequestBody DeleteWeightEntryRequest request) {
        weightEntryService.deleteWeightEntry(request.getUserId(), request.getEntryDate());
        return ResponseEntity.noContent().build();
    }
}