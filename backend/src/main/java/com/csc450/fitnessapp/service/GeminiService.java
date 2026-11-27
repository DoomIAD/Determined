package com.csc450.fitnessapp.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.csc450.fitnessapp.model.Schedule;
import com.csc450.fitnessapp.model.UserAttribute;
import com.csc450.fitnessapp.model.Workout;
import com.csc450.fitnessapp.repository.ExerciseRepository;
import com.csc450.fitnessapp.repository.ScheduleRepository;
import com.csc450.fitnessapp.repository.UserAttributeRepository;
import com.csc450.fitnessapp.repository.WorkoutRepository;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Map;
import java.util.List;


@Service
public class GeminiService {

        private final String apiKey;
        private final String model;
        private final HttpClient httpClient;
        private final ObjectMapper objectMapper;
        public record ChatHistoryItem(String role, String text) {}

        private final ScheduleRepository scheduleRepository;
        private final WorkoutRepository workoutRepository;
        private final UserAttributeRepository userAttributeRepository;


        public GeminiService(
                @Value("${gemini.api.key}") String apiKey,
                @Value("${gemini.model}") String model,
                ObjectMapper objectMapper,
                ScheduleRepository scheduleRepository,
                WorkoutRepository workoutRepository,
                UserAttributeRepository userAttributeRepository
        ) {
        this.apiKey = apiKey;
        this.model = model;
        this.objectMapper = objectMapper;

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();

        this.scheduleRepository = scheduleRepository;
        this.workoutRepository = workoutRepository;
        this.userAttributeRepository = userAttributeRepository;

        }

        public String generate(String prompt) {
        try {
                String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                        + model + ":generateContent";

                // Gemini's generateContent request format.
                Map<String, Object> requestBody = Map.of(
                        "contents", new Object[]{
                                Map.of(
                                        "parts", new Object[]{
                                                Map.of("text", prompt)
                                        }
                                )
                        }
                );

                String jsonBody = objectMapper.writeValueAsString(requestBody);

                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .header("Content-Type", "application/json")
                        .header("x-goog-api-key", apiKey)
                        .timeout(Duration.ofSeconds(45))
                        .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                        .build();

                HttpResponse<String> response = httpClient.send(
                        request,
                        HttpResponse.BodyHandlers.ofString()
                );

                if (response.statusCode() != 200) {
                throw new IllegalStateException(
                        "Gemini request failed with HTTP "
                                + response.statusCode()
                );
                }

                JsonNode responseJson = objectMapper.readTree(response.body());

                JsonNode parts = responseJson.path("candidates")
                        .path(0)
                        .path("content")
                        .path("parts");

                StringBuilder result = new StringBuilder();

                for (JsonNode part : parts) {
                if (part.has("text")) {
                        result.append(part.get("text").asText());
                }
                }

                if (result.isEmpty()) {
                throw new IllegalStateException(
                        "Gemini returned no text."
                );
                }

                return result.toString();

        } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new IllegalStateException(
                        "Gemini request was interrupted.",
                        e
                );

        } catch (Exception e) {
                throw new IllegalStateException(
                        "Unable to generate a Gemini response.",
                        e
                );
        }
        }

        public String generateCoachReply(
        Integer userId,
        String userMessage,
        List<ChatHistoryItem> chatHistory
        ) {
        // Load user attributes, schedules, and workouts by userId
        UserAttribute userAttribute = userAttributeRepository.findByUser_UserId(userId)
        .orElse(null);
        List<Schedule> schedules = scheduleRepository.findByUserId(userId);
        List<Workout> workouts = workoutRepository.findByUserId(userId);

        // Format records into readable text so the coach sees actual field values
        String formattedAttributes = formatUserAttribute(userAttribute);
        String formattedSchedules = formatSchedules(schedules);
        String formattedWorkouts = formatWorkouts(workouts);

        String prompt = """
        You are a helpful fitness coach.
        Use the user's profile attributes, schedule, and workouts below to give accurate, personalized advice.
        If information is missing from the context, say so instead of guessing.

        User Attributes:
        %s

        Schedules:
        %s

        Workouts:
        %s

        Chat history:
        %s

        User message:
        %s
        """.formatted(
                formattedAttributes,
                formattedSchedules,
                formattedWorkouts,
                chatHistory,
                userMessage
        );

        return generate(prompt);
        }

        private String formatUserAttribute(UserAttribute userAttribute) {
        if (userAttribute == null) {
        return "None recorded.";
        }

        return """
        - Birthdate: %s
        - Gender: %s
        - Height (cm): %s
        - Current Weight (kg): %s
        - Goal Weight (kg): %s
        - Neck Circumference: %s
        - Waist Circumference: %s
        """.formatted(
        userAttribute.getBirthdate(),
        userAttribute.getGender(),
        userAttribute.getHeightCm(),
        userAttribute.getWeightKg(),
        userAttribute.getGoalWeight(),
        userAttribute.getNeckCircumference(),
        userAttribute.getWaistCircumference()
        ).trim();
        }

        private String formatSchedules(List<Schedule> schedules) {
        if (schedules == null || schedules.isEmpty()) {
        return "None recorded.";
        }

        return schedules.stream()
        .map(scheduleItem -> "- %s (scheduleId=%s, recurrenceType=%s, isActive=%s)".formatted(
        scheduleItem.getName(),
        scheduleItem.getScheduleId(),
        scheduleItem.getRecurrenceType(),
        scheduleItem.getIsActive()
        ))
        .reduce((left, right) -> left + "\n" + right)
        .orElse("None recorded.");
        }

        private String formatWorkouts(List<Workout> workouts) {
        if (workouts == null || workouts.isEmpty()) {
        return "None recorded.";
        }

        return workouts.stream()
        .map(workoutItem -> "- %s (workoutId=%s, scheduleId=%s, dayOfWeek=%s, startTime=%s, description=%s)".formatted(
        workoutItem.getWorkoutName(),
        workoutItem.getWorkoutId(),
        workoutItem.getScheduleId(),
        workoutItem.getDayOfWeek(),
        workoutItem.getStartTime(),
        workoutItem.getWorkoutDescription()
        ))
        .reduce((left, right) -> left + "\n" + right)
        .orElse("None recorded.");
        }

}