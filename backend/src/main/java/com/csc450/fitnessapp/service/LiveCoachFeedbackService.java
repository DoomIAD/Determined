package com.csc450.fitnessapp.service;

import org.springframework.stereotype.Service;
import java.util.Map;
import java.util.Set;

@Service
public class LiveCoachFeedbackService {
    private static final Set<String> EXERCISES = Set.of("squat", "pushup", "bicep_curl");
    private final GeminiService geminiService;

    public LiveCoachFeedbackService(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    public Map<String, String> generateFeedback(Map<String, Object> input) {
        String exercise = String.valueOf(input.getOrDefault("exercise", ""));
        if (!EXERCISES.contains(exercise)) {
            throw new IllegalArgumentException("Unsupported exercise");
        }
        // Only allow known numeric measurements into the prompt; never send camera images.
        StringBuilder measurements = new StringBuilder();
        for (String key : new String[]{"kneeAngle", "hipAngle", "elbowAngle", "bodyAngle", "torsoLeanDegrees"}) {
            Object value = input.get(key);
            if (value instanceof Number number && Double.isFinite(number.doubleValue())) {
                measurements.append(key).append(": ")
                        .append(Math.round(number.doubleValue() * 10.0) / 10.0).append(" degrees\n");
            }
        }
        if (measurements.isEmpty()) {
            throw new IllegalArgumentException("No usable joint measurements");
        }
        int reps = input.get("repetitions") instanceof Number n ? Math.max(0, Math.min(10000, n.intValue())) : 0;
        String phase = String.valueOf(input.getOrDefault("phase", "unknown"))
                .replaceAll("[^a-zA-Z _-]", "");
        if (phase.length() > 40) phase = phase.substring(0, 40);

        String prompt = """
                You are FitFitness, a concise live exercise coach. You receive ONLY 2D pose
                measurements from a single camera, not video. Do not claim to see anything
                beyond these measurements. Measurements may be unreliable due to camera angle.
                Exercise: %s
                Movement phase: %s
                Completed repetitions: %d
                Measurements:\n%s
                Give ONE useful, specific, cautious coaching cue grounded in the available
                measurements. If they do not support a correction, give a short neutral
                encouragement. Never diagnose injury, claim certainty, or invent measurements.
                Avoid repeating numeric angles unless helpful. No markdown, no lists.
                Return a single plain-text sentence, maximum 18 words.
                """.formatted(exercise, phase, reps, measurements);
        String generated = geminiService.generate(prompt).strip()
                .replaceAll("[\\r\\n]+", " ")
                .replaceAll("[`*#]", "");
        if (generated.isBlank()) throw new IllegalStateException("Gemini returned empty feedback");
        if (generated.length() > 180) generated = generated.substring(0, 180).strip();
        return Map.of("message", generated, "source", "gemini");
    }
}
