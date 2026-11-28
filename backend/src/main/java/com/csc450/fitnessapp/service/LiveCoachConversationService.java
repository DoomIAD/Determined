package com.csc450.fitnessapp.service;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class LiveCoachConversationService {

    private final GeminiService geminiService;

    public LiveCoachConversationService(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    public String respond(
            String question,
            String exercise,
            String phase,
            int repetitions,
            Map<String, Double> measurements,
            List<Map<String, String>> history
    ) {
        StringBuilder prompt = new StringBuilder();

        prompt.append("""
                You are FitFitness Live Coach, a friendly and knowledgeable
                personal fitness assistant.

                The user is currently exercising while their camera tracks
                body movement.

                Guidelines:
                - Respond conversationally, as if speaking aloud.
                - Keep responses concise, usually 1 to 3 sentences.
                - Answer exercise technique questions clearly.
                - Use available pose measurements when relevant.
                - Never claim to see details not provided by the measurements.
                - Ask follow-up questions when clarification is needed.
                - If the user reports pain, advise stopping the movement.
                - Do not diagnose injuries.
                - Do not recommend exercising through pain.

                Current workout:
                """);

        prompt.append("\nExercise: ").append(exercise);
        prompt.append("\nMovement phase: ").append(phase);
        prompt.append("\nRepetitions: ").append(repetitions);
        prompt.append("\nMeasurements: ").append(measurements);

        prompt.append("\n\nRecent conversation:\n");

        if (history != null) {
            history.stream()
                    .skip(Math.max(0, history.size() - 10))
                    .forEach(message -> {
                        prompt.append(message.getOrDefault("role", "user"))
                                .append(": ")
                                .append(message.getOrDefault("text", ""))
                                .append("\n");
                    });
        }

        prompt.append("\nUser: ").append(question);
        prompt.append("\nCoach:");

        return geminiService.generate(prompt.toString());
    }
}