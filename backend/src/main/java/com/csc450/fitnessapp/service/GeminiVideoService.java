
package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.AiVideoAnalysisResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class GeminiVideoService {

    private static final String API_BASE =
            "https://generativelanguage.googleapis.com";

    private static final long MAX_BYTES = 100L * 1024 * 1024;
    private static final Set<String> MIME_TYPES =
            Set.of("video/mp4", "video/quicktime");

    private final String apiKey;
    private final String model;
    private final ObjectMapper mapper;
    private final HttpClient client;

    public GeminiVideoService(
            @Value("${gemini.api.key}") String apiKey,
            @Value("${gemini.model}") String model,
            ObjectMapper mapper
    ) {
        this.apiKey = apiKey;
        this.model = model;
        this.mapper = mapper;
        this.client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .build();
    }

    public AiVideoAnalysisResponse analyze(
            MultipartFile video,
            String exerciseName
    ) {
        validate(video, exerciseName);

        String remoteFileName = null;

        try {
            String mimeType = video.getContentType();
            byte[] bytes = video.getBytes();

            // Start a resumable upload session.
            String metadata = mapper.writeValueAsString(
                    Map.of("file", Map.of(
                            "display_name", "fitness-exercise-video"
                    ))
            );

            HttpRequest startRequest = HttpRequest.newBuilder()
                    .uri(URI.create(API_BASE + "/upload/v1beta/files"))
                    .header("x-goog-api-key", apiKey)
                    .header("X-Goog-Upload-Protocol", "resumable")
                    .header("X-Goog-Upload-Command", "start")
                    .header("X-Goog-Upload-Header-Content-Length",
                            String.valueOf(bytes.length))
                    .header("X-Goog-Upload-Header-Content-Type", mimeType)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(45))
                    .POST(HttpRequest.BodyPublishers.ofString(metadata))
                    .build();

            HttpResponse<String> startResponse = send(startRequest);

            if (startResponse.statusCode() != 200) {
                throw new IllegalStateException(
                        "Gemini upload initialization failed: HTTP "
                                + startResponse.statusCode()
                );
            }

            String uploadUrl = startResponse.headers()
                    .firstValue("X-Goog-Upload-URL")
                    .orElseThrow(() -> new IllegalStateException(
                            "Gemini did not provide an upload URL."
                    ));

            // Transfer the video and finalize the upload.
            HttpRequest uploadRequest = HttpRequest.newBuilder()
                    .uri(URI.create(uploadUrl))
                    .header("X-Goog-Upload-Offset", "0")
                    .header("X-Goog-Upload-Command", "upload, finalize")
                    .header("Content-Type", mimeType)
                    .timeout(Duration.ofMinutes(5))
                    .POST(HttpRequest.BodyPublishers.ofByteArray(bytes))
                    .build();

            HttpResponse<String> uploadResponse = send(uploadRequest);

            if (uploadResponse.statusCode() != 200) {
                throw new IllegalStateException(
                        "Gemini video upload failed: HTTP "
                                + uploadResponse.statusCode()
                );
            }

            JsonNode uploadedFile = mapper.readTree(uploadResponse.body())
                    .path("file");

            remoteFileName = uploadedFile.path("name").asText();
            String fileUri = uploadedFile.path("uri").asText();

            if (remoteFileName.isBlank() || fileUri.isBlank()) {
                throw new IllegalStateException(
                        "Gemini did not return a valid file reference."
                );
            }

            // Video files may need time to finish processing.
            String state = uploadedFile.path("state").asText();

            for (int attempt = 0;
                 !"ACTIVE".equals(state) && attempt < 30;
                 attempt++) {

                if ("FAILED".equals(state)) {
                    throw new IllegalStateException(
                            "Gemini could not process the video."
                    );
                }

                Thread.sleep(2000);

                HttpRequest statusRequest = HttpRequest.newBuilder()
                        .uri(URI.create(API_BASE + "/v1beta/" + remoteFileName))
                        .header("x-goog-api-key", apiKey)
                        .timeout(Duration.ofSeconds(30))
                        .GET()
                        .build();

                HttpResponse<String> statusResponse = send(statusRequest);

                if (statusResponse.statusCode() != 200) {
                    throw new IllegalStateException(
                            "Gemini file status failed: HTTP "
                                    + statusResponse.statusCode()
                    );
                }

                state = mapper.readTree(statusResponse.body())
                        .path("state").asText();
            }

            if (!"ACTIVE".equals(state)) {
                throw new IllegalStateException(
                        "Video processing did not finish in time."
                );
            }

            String prompt = """
                    You are an AI fitness technique reviewer.
                    Review the provided video of the exercise named below.

                    Exercise: %s

                    Only describe movements clearly visible in the video.
                    Do not invent observations.
                    Evaluate technique, control, range of motion, and posture
                    where the camera angle permits.

                    A score is an approximate coaching assessment,
                    not a medical diagnosis or precise biomechanical measurement.

                    If the exercise is not visible or cannot be evaluated
                    reliably, return score null, grade "Not graded",
                    confidence "low", and explain why in summary.

                    Return ONLY a JSON object with these fields:
                    exerciseName: string
                    score: integer from 0 to 100, or null
                    grade: string ("A", "B", "C", "D", "F", or "Not graded")
                    strengths: array of strings
                    improvements: array of strings
                    recommendations: array of strings
                    confidence: string ("low", "medium", or "high")
                    summary: string

                    Do not include markdown code fences.
                    """.formatted(exerciseName);

            String requestJson = mapper.writeValueAsString(
                    Map.of(
                            "contents", List.of(
                                    Map.of("parts", List.of(
                                            Map.of("file_data", Map.of(
                                                    "mime_type", mimeType,
                                                    "file_uri", fileUri
                                            )),
                                            Map.of("text", prompt)
                                    ))
                            ),
                            "generationConfig", Map.of(
                                    "responseMimeType", "application/json"
                            )
                    )
            );

            HttpRequest analysisRequest = HttpRequest.newBuilder()
                    .uri(URI.create(API_BASE + "/v1beta/models/"
                            + model + ":generateContent"))
                    .header("x-goog-api-key", apiKey)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofMinutes(3))
                    .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                    .build();

            HttpResponse<String> analysisResponse = send(analysisRequest);

            if (analysisResponse.statusCode() != 200) {
                throw new IllegalStateException(
                        "Gemini analysis failed: HTTP "
                                + analysisResponse.statusCode()
                );
            }

            JsonNode parts = mapper.readTree(analysisResponse.body())
                    .path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts");

            StringBuilder generatedText = new StringBuilder();

            for (JsonNode part : parts) {
                if (part.has("text")) {
                    generatedText.append(part.get("text").asText());
                }
            }

            if (generatedText.isEmpty()) {
                throw new IllegalStateException(
                        "Gemini returned no video analysis."
                );
            }

            AiVideoAnalysisResponse result = mapper.readValue(
                    generatedText.toString(),
                    AiVideoAnalysisResponse.class
            );

            if (result == null
                    || result.exerciseName() == null
                    || result.confidence() == null
                    || result.summary() == null
                    || result.score() != null
                    && (result.score() < 0 || result.score() > 100)) {
                throw new IllegalStateException(
                        "Gemini returned an invalid analysis."
                );
            }

            return result;

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(
                    "Video analysis was interrupted.", e
            );
        } catch (IOException e) {
            throw new IllegalStateException(
                    "Video upload or analysis failed.", e
            );
        } finally {
            // Remove the Gemini-hosted file after processing.
            if (remoteFileName != null && !remoteFileName.isBlank()) {
                try {
                    HttpRequest deleteRequest = HttpRequest.newBuilder()
                            .uri(URI.create(
                                    API_BASE + "/v1beta/" + remoteFileName
                            ))
                            .header("x-goog-api-key", apiKey)
                            .timeout(Duration.ofSeconds(30))
                            .DELETE()
                            .build();

                    send(deleteRequest);
                } catch (Exception ignored) {
                    // Cleanup failure should not replace the analysis result.
                }
            }
        }
    }

    private void validate(MultipartFile video, String exerciseName) {
        if (video == null || video.isEmpty()) {
            throw new IllegalArgumentException("Video is required.");
        }

        if (video.getSize() > MAX_BYTES) {
            throw new IllegalArgumentException(
                    "Video must be 100 MB or smaller."
            );
        }

        if (exerciseName == null || exerciseName.isBlank()) {
            throw new IllegalArgumentException(
                    "Exercise name is required."
            );
        }

        if (exerciseName.length() > 100) {
            throw new IllegalArgumentException(
                    "Exercise name must be 100 characters or fewer."
            );
        }

        if (!MIME_TYPES.contains(video.getContentType())) {
            throw new IllegalArgumentException(
                    "Only MP4 and MOV videos are supported."
            );
        }
    }

    private HttpResponse<String> send(HttpRequest request)
            throws IOException, InterruptedException {
        return client.send(
                request,
                HttpResponse.BodyHandlers.ofString()
        );
    }
}
