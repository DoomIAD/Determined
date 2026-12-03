package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.dto.AiWorkoutRequest;
import com.csc450.fitnessapp.dto.AiWorkoutResponse;
import com.csc450.fitnessapp.service.AiWorkoutService;
import com.csc450.fitnessapp.service.GeminiService;
import com.csc450.fitnessapp.service.GeminiService.ChatHistoryItem;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

//implementing Video upload
import com.csc450.fitnessapp.dto.AiVideoAnalysisResponse;
import com.csc450.fitnessapp.service.GeminiVideoService;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.List;


@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final GeminiService geminiService;
    private final AiWorkoutService aiWorkoutService;
    private final GeminiVideoService geminiVideoService;

    public AiController(
            GeminiService geminiService,
            AiWorkoutService aiWorkoutService,
            GeminiVideoService geminiVideoService
    ) {
        this.geminiService = geminiService;
        this.aiWorkoutService = aiWorkoutService;
        this.geminiVideoService = geminiVideoService;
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

    @PostMapping(
            value = "/analyze-video",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public AiVideoAnalysisResponse analyzeVideo(
            @RequestPart("video") MultipartFile video,
            @RequestParam("exerciseName") String exerciseName
    ) {
        return geminiVideoService.analyze(video, exerciseName);
    }


    public record ChatRequest(
            String message,
            List<ChatHistoryItem> chatHistory
    ) {}

    @PostMapping("/chat")
    public Map<String, String> sendChatMessage(Integer userId, @RequestBody ChatRequest chatRequest) {
        if (chatRequest == null || chatRequest.message() == null || chatRequest.message().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message must not be blank.");
        }

        String aiReply = geminiService.generateCoachReply(
                userId,
                chatRequest.message(),
                chatRequest.chatHistory()
        );

        return Map.of("reply", aiReply);
    }
}