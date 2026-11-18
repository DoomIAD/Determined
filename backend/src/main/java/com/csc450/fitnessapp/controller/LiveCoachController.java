
package com.csc450.fitnessapp.controller;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/live-coach")
public class LiveCoachController {

    private static final String POSE_SERVICE_BASE_URL =
            "http://127.0.0.1:8001";

    private final ObjectMapper objectMapper = new ObjectMapper();

    private final HttpClient httpClient = HttpClient.newBuilder()
            .version(HttpClient.Version.HTTP_1_1)
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    // --------------------------------------------------
    // SEND REQUEST TO PYTHON
    // --------------------------------------------------

    private ResponseEntity<?> sendToPython(
            String method,
            String path,
            String contentType,
            byte[] body
    ) {
        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder()
                    .uri(URI.create(POSE_SERVICE_BASE_URL + path))
                    .timeout(Duration.ofSeconds(30))
                    .header("Accept", "application/json");

            if (contentType != null) {
                builder.header("Content-Type", contentType);
            }

            if ("POST".equals(method)) {
                builder.POST(
                        HttpRequest.BodyPublishers.ofByteArray(
                                body == null ? new byte[0] : body
                        )
                );
            } else {
                builder.GET();
            }

            HttpResponse<String> response = httpClient.send(
                    builder.build(),
                    HttpResponse.BodyHandlers.ofString()
            );

            System.out.println(
                    "LIVE COACH: Python " + method + " " + path
                            + " -> HTTP " + response.statusCode()
            );

            if (response.statusCode() >= 400) {
                System.err.println(
                        "LIVE COACH: Python response: "
                                + response.body()
                );
            }

            Object result;

            try {
                result = objectMapper.readValue(
                        response.body(),
                        Object.class
                );
            } catch (Exception parseError) {
                result = Map.of(
                        "message", response.body()
                );
            }

            return ResponseEntity.status(response.statusCode())
                    .body(result);

        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            return serviceUnavailable(error);

        } catch (Exception error) {
            return serviceUnavailable(error);
        }
    }

    // --------------------------------------------------
    // SNAPSHOT ANALYSIS
    // --------------------------------------------------

    @PostMapping(
            value = "/analyze",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> analyzeSnapshot(
            @RequestParam("image") MultipartFile image
    ) {

        if (image.isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of(
                            "success", false,
                            "message", "No image was uploaded"
                    )
            );
        }

        try {
            String boundary = "FitFitness-" + UUID.randomUUID();

            ByteArrayOutputStream output =
                    new ByteArrayOutputStream();

            String header =
                    "--" + boundary + "\r\n"
                            + "Content-Disposition: form-data; "
                            + "name=\"image\"; filename=\"snapshot.jpg\"\r\n"
                            + "Content-Type: image/jpeg\r\n\r\n";

            output.write(
                    header.getBytes(StandardCharsets.UTF_8)
            );

            output.write(image.getBytes());

            output.write(
                    ("\r\n--" + boundary + "--\r\n")
                            .getBytes(StandardCharsets.UTF_8)
            );

            System.out.println(
                    "LIVE COACH: Forwarding snapshot, bytes="
                            + image.getSize()
            );

            return sendToPython(
                    "POST",
                    "/detect",
                    "multipart/form-data; boundary=" + boundary,
                    output.toByteArray()
            );

        } catch (IOException error) {
            return serviceUnavailable(error);
        }
    }

    // --------------------------------------------------
    // START WORKOUT SESSION
    // --------------------------------------------------

    @PostMapping("/sessions/start")
    public ResponseEntity<?> startSession(
            @RequestBody Map<String, Object> request
    ) {

        try {
            byte[] json = objectMapper.writeValueAsBytes(request);

            System.out.println(
                    "LIVE COACH: Starting session with "
                            + new String(json, StandardCharsets.UTF_8)
            );

            return sendToPython(
                    "POST",
                    "/sessions/start",
                    "application/json",
                    json
            );

        } catch (Exception error) {
            return serviceUnavailable(error);
        }
    }

    // --------------------------------------------------
    // SUBMIT LANDMARK FRAMES
    // --------------------------------------------------

    @PostMapping("/sessions/{sessionId}/frames")
    public ResponseEntity<?> submitFrames(
            @PathVariable String sessionId,
            @RequestBody Map<String, Object> request
    ) {

        try {
            byte[] json = objectMapper.writeValueAsBytes(request);

            return sendToPython(
                    "POST",
                    "/sessions/" + sessionId + "/frames",
                    "application/json",
                    json
            );

        } catch (Exception error) {
            return serviceUnavailable(error);
        }
    }

    // --------------------------------------------------
    // GET WORKOUT SESSION
    // --------------------------------------------------

    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<?> getSession(
            @PathVariable String sessionId
    ) {

        return sendToPython(
                "GET",
                "/sessions/" + sessionId,
                null,
                null
        );
    }

    // --------------------------------------------------
    // END WORKOUT SESSION
    // --------------------------------------------------

    @PostMapping("/sessions/{sessionId}/end")
    public ResponseEntity<?> endSession(
            @PathVariable String sessionId
    ) {

        return sendToPython(
                "POST",
                "/sessions/" + sessionId + "/end",
                null,
                new byte[0]
        );
    }

    // --------------------------------------------------
    // ERROR HANDLING
    // --------------------------------------------------

    private ResponseEntity<?> serviceUnavailable(
            Exception error
    ) {

        System.err.println(
                "LIVE COACH: Communication error: "
                        + error.getMessage()
        );

        error.printStackTrace();

        return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(
                Map.of(
                        "success", false,
                        "message",
                        "Workout analysis service unavailable"
                )
        );
    }
}
