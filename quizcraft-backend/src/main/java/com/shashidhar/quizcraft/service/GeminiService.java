package com.shashidhar.quizcraft.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import tools.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;

// GeminiService.java
@Service
public class GeminiService {

    @Value("${gemini.api.key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final String GEMINI_URL =
            "https://generativelanguage.googleapis.com/v1beta/models/" +
                    "gemini-2.5-flash:generateContent?key=";

    public String generateQuiz(String topic, String difficulty, int count) {
        String prompt = """
            Generate %d %s difficulty quiz questions about: %s
            
            Return ONLY a valid JSON array. No explanation, no markdown, no extra text.
            Format:
            [
              {
                "questionText": "...",
                "questionType": "MCQ",
                "options": ["A", "B", "C", "D"],
                "correctAnswer": "A",
                "explanation": "..."
              }
            ]
            
            Rules:
            - questionType must be MCQ, TRUE_FALSE, or SHORT_ANSWER
            - For MCQ: provide exactly 4 options
            - For TRUE_FALSE: options must be ["True", "False"]
            - For SHORT_ANSWER: options array must be empty []
            - correctAnswer must exactly match one of the options
            - explanation should be 1-2 sentences
            """.formatted(count, difficulty, topic);

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity =
                new HttpEntity<>(requestBody, headers);

        ResponseEntity<Map> response = restTemplate.postForEntity(
                GEMINI_URL + apiKey, entity, Map.class);

        // Extract text from Gemini response
        List<Map> candidates = (List<Map>) response.getBody().get("candidates");
        Map content = (Map) candidates.get(0).get("content");
        List<Map> parts = (List<Map>) content.get("parts");
        String rawText = (String) parts.get(0).get("text");

        // Strip markdown code fences if Gemini adds them
        rawText = rawText.strip();
        if (rawText.startsWith("```")) {
            rawText = rawText.replaceAll("```json", "")
                    .replaceAll("```", "")
                    .strip();
        }

        return rawText;
    }
}