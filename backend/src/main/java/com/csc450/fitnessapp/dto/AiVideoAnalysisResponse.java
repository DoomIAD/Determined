package com.csc450.fitnessapp.dto;

import java.util.List;

public record AiVideoAnalysisResponse(
        String exerciseName,
        Integer score,
        String grade,
        List<String> strengths,
        List<String> improvements,
        List<String> recommendations,
        String confidence,
        String summary
) {

}