package com.webresume.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class LlmClient {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;
    private final String model;
    private final Duration timeout;

    public LlmClient(
            @Value("${ai.base-url}") String baseUrl,
            @Value("${ai.model}") String model,
            @Value("${ai.timeout}") long timeoutMs) {
        this.webClient = WebClient.builder().baseUrl(baseUrl).build();
        this.objectMapper = new ObjectMapper();
        this.model = model;
        this.timeout = Duration.ofMillis(timeoutMs);
    }

    public String chatCompletion(String systemPrompt, String userPrompt, String apiKey) {
        return chatCompletion(null, null, systemPrompt, userPrompt, apiKey);
    }

    public String chatCompletion(String overrideBaseUrl, String overrideModel,
                                 String systemPrompt, String userPrompt, String apiKey) {
        String targetModel = overrideModel != null && !overrideModel.isBlank() ? overrideModel : model;

        Map<String, Object> body = Map.of(
                "model", targetModel,
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userPrompt)
                ),
                "temperature", 0.1,
                "max_tokens", 4096
        );

        WebClient client = webClient;
        if (overrideBaseUrl != null && !overrideBaseUrl.isBlank()) {
            HttpClient httpClient = HttpClient.create()
                    .resolver(spec -> spec.ndots(1));
            client = WebClient.builder()
                    .baseUrl(overrideBaseUrl)
                    .clientConnector(new ReactorClientHttpConnector(httpClient))
                    .build();
        }

        String responseBody = client.post()
                .uri("/chat/completions")
                .header("Authorization", "Bearer " + apiKey)
                .header("Content-Type", "application/json")
                .bodyValue(body)
                .retrieve()
                .bodyToMono(String.class)
                .timeout(timeout)
                .block();

        try {
            JsonNode root = objectMapper.readTree(responseBody);
            return root.path("choices").get(0).path("message").path("content").asText();
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse LLM response", e);
        }
    }
}
