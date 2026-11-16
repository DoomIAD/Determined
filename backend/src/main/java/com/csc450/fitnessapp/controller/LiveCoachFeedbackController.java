package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.service.LiveCoachFeedbackService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
@RequestMapping("/api/live-coach")
public class LiveCoachFeedbackController {
    private final LiveCoachFeedbackService feedbackService;

    public LiveCoachFeedbackController(LiveCoachFeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @PostMapping("/feedback")
    public ResponseEntity<?> feedback(@RequestBody Map<String, Object> request) {
        try {
            return ResponseEntity.ok(feedbackService.generateFeedback(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            // Keep Gemini errors out of the client; workout tracking continues regardless.
            System.err.println("LIVE COACH Gemini feedback failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("message", "Gemini coaching temporarily unavailable"));
        }
    }
}
