package com.csc450.fitnessapp.controller;

import java.util.Map;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/live-coach")
public class LiveCoachController {

    private final RestClient restClient = RestClient.create();

    private static final String POSE_SERVICE_BASE_URL =
            "http://127.0.0.1:8001";

    private static final String POSE_SERVICE_URL =
            POSE_SERVICE_BASE_URL + "/detect";

    // --------------------------------------------------
    // EXISTING SNAPSHOT ANALYSIS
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
            ByteArrayResource imageResource = new ByteArrayResource(
                    image.getBytes()
            ) {
                @Override
                public String getFilename() {
                    return "snapshot.jpg";
                }
            };

            HttpHeaders fileHeaders = new HttpHeaders();
            fileHeaders.setContentType(MediaType.IMAGE_JPEG);

            HttpEntity<ByteArrayResource> filePart =
                    new HttpEntity<>(imageResource, fileHeaders);

            MultiValueMap<String, Object> body =
                    new LinkedMultiValueMap<>();

            body.add("image", filePart);

            Map<?, ?> poseResult = restClient.post()
                    .uri(POSE_SERVICE_URL)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(body)
                    .retrieve()
                    .body(Map.class);

            return ResponseEntity.ok(poseResult);

        } catch (Exception error) {
            error.printStackTrace();

            return ResponseEntity.status(
                    HttpStatus.BAD_GATEWAY
            ).body(
                    Map.of(
                            "success", false,
                            "message", "Pose detection service unavailable"
                    )
            );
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
            Map<?, ?> result = restClient.post()
                    .uri(POSE_SERVICE_BASE_URL + "/sessions/start")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(Map.class);

            return ResponseEntity.ok(result);

        } catch (Exception error) {
            return poseServiceUnavailable(error);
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
            Map<?, ?> result = restClient.post()
                    .uri(POSE_SERVICE_BASE_URL
                            + "/sessions/{sessionId}/frames", sessionId)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(Map.class);

            return ResponseEntity.ok(result);

        } catch (Exception error) {
            return poseServiceUnavailable(error);
        }
    }

    // --------------------------------------------------
    // GET WORKOUT SESSION
    // --------------------------------------------------

    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<?> getSession(
            @PathVariable String sessionId
    ) {
        try {
            Map<?, ?> result = restClient.get()
                    .uri(POSE_SERVICE_BASE_URL
                            + "/sessions/{sessionId}", sessionId)
                    .retrieve()
                    .body(Map.class);

            return ResponseEntity.ok(result);

        } catch (Exception error) {
            return poseServiceUnavailable(error);
        }
    }

    // --------------------------------------------------
    // END WORKOUT SESSION
    // --------------------------------------------------

    @PostMapping("/sessions/{sessionId}/end")
    public ResponseEntity<?> endSession(
            @PathVariable String sessionId
    ) {
        try {
            Map<?, ?> result = restClient.post()
                    .uri(POSE_SERVICE_BASE_URL
                            + "/sessions/{sessionId}/end", sessionId)
                    .retrieve()
                    .body(Map.class);

            return ResponseEntity.ok(result);

        } catch (Exception error) {
            return poseServiceUnavailable(error);
        }
    }

    // --------------------------------------------------
    // SHARED ERROR HANDLING
    // --------------------------------------------------

    private ResponseEntity<?> poseServiceUnavailable(
            Exception error
    ) {
        error.printStackTrace();

        return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(
                Map.of(
                        "success", false,
                        "message", "Workout analysis service unavailable"
                )
        );
    }
}