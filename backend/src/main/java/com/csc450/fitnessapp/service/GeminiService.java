package com.csc450.fitnessapp.service;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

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

    public GeminiService(
            @Value("${gemini.api.key}") String apiKey,
            @Value("${gemini.model}") String model,
            ObjectMapper objectMapper
    ) {
        this.apiKey = apiKey;
        this.model = model;
        this.objectMapper = objectMapper;

        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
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
                String userMessage,
                List<ChatHistoryItem> chatHistory
        ) {
        String prompt = """
                You are a helpful fitness coach.
                Chat history: %s
                User message: %s
                """.formatted(chatHistory, userMessage);

        return generate(prompt);
        }
}