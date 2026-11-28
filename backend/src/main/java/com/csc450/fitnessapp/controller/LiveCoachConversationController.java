
package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.service.LiveCoachConversationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/live-coach")
public class LiveCoachConversationController {

    private final LiveCoachConversationService conversationService;

    public LiveCoachConversationController(
            LiveCoachConversationService conversationService
    ) {
        this.conversationService = conversationService;
    }

    public record ConversationMessage(
            @NotBlank String role,
            @NotBlank String text
    ) {}

    public record ConversationRequest(
            @NotBlank @Size(max = 1000) String question,
            @NotBlank String exercise,
            String phase,
            int repetitions,
            Map<String, Double> measurements,
            @Size(max = 10) List<@Valid ConversationMessage> history
    ) {}

    public record ConversationResponse(String message) {}

    @PostMapping("/conversation")
    public ConversationResponse converse(
            @Valid @RequestBody ConversationRequest request
    ) {
        List<Map<String, String>> history =
                request.history() == null
                        ? List.of()
                        : request.history().stream()
                        .map(message -> Map.of(
                                "role", message.role(),
                                "text", message.text()
                        ))
                        .toList();

        String response = conversationService.respond(
                request.question(),
                request.exercise(),
                request.phase(),
                request.repetitions(),
                request.measurements() == null
                        ? Map.of()
                        : request.measurements(),
                history
        );

        return new ConversationResponse(response);
    }
}
