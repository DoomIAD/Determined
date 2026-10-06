package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.dto.AiWorkoutRequest;
import com.csc450.fitnessapp.dto.AiWorkoutResponse;
import com.csc450.fitnessapp.service.AiWorkoutService;
import com.csc450.fitnessapp.service.GeminiService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final GeminiService geminiService;
    private final AiWorkoutService aiWorkoutService;

    public AiController(
            GeminiService geminiService,
            AiWorkoutService aiWorkoutService
    ) {
        this.geminiService = geminiService;
        this.aiWorkoutService = aiWorkoutService;
    }

    @GetMapping("/test")
    public Map<String, String> testGemini() {

        String response = geminiService.generate(
                "Respond with exactly this sentence: " +
                        "Gemini is connected to the fitness app."
        );

        return Map.of("message", response);
    }

    @PostMapping("/workout-plan")
    public AiWorkoutResponse generateWorkoutPlan(
            @Valid @RequestBody AiWorkoutRequest request
    ) {
        return aiWorkoutService.generateWorkoutPlan(request);
    }
}