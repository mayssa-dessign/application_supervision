package com.telecom.service_alertes.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

@Service
public class OpenAIService {

    @Value("${openai.api-key}")
    private String apiKey;

    private WebClient webClient;

    @jakarta.annotation.PostConstruct
    public void init() {
        this.webClient = WebClient.builder()
                .baseUrl("https://api.openai.com/v1")
                .defaultHeader("Authorization", "Bearer " + apiKey)
                .build();
    }

    public Mono<String> classify(String text) {
        return webClient.post()
                .uri("/chat/completions")
                .bodyValue(Map.of(
                        "model", "gpt-4o-mini", // Utilisation du modèle recommandé
                        "messages", new Object[]{
                                Map.of("role", "system", "content", "You are a telecom expert. Reply ONLY in valid JSON: {\"category\": \"string\", \"severity\": \"string\"}. Severity must be LOW, MEDIUM, HIGH or CRITICAL."),
                                Map.of("role", "user", "content", "Classify this alert: " + text)
                        }
                ))
                .retrieve()
                .bodyToMono(String.class)
                .onErrorResume(e -> {
                    System.out.println("⚠️ Quota OpenAI dépassé ou erreur API. Utilisation du mode Simulation (Secours).");
                    String simulatedCategory = text.toLowerCase().contains("kafka") || text.toLowerCase().contains("network") ? "Network/Infrastructure" : "Application Error";
                    String simulatedSeverity = text.toLowerCase().contains("not reachable") ? "CRITICAL" : "HIGH";
                    return Mono.just(String.format("{\"choices\":[{\"message\":{\"content\":\"{\\\"category\\\": \\\"%s\\\", \\\"severity\\\": \\\"%s\\\"}\"}}]}", simulatedCategory, simulatedSeverity));
                })
                .map(response -> extractJsonFromResponse(response, "category"));
    }

    public Mono<String> evaluateImpact(String text) {
        return webClient.post()
                .uri("/chat/completions")
                .bodyValue(Map.of(
                        "model", "gpt-4o-mini",
                        "messages", new Object[]{
                                Map.of("role", "system", "content", "You are a telecom expert. Reply ONLY in valid JSON: {\"impactScore\": number}. Score from 0.0 to 10.0."),
                                Map.of("role", "user", "content", "Evaluate business impact: " + text)
                        }
                ))
                .retrieve()
                .bodyToMono(String.class)
                .onErrorResume(e -> {
                    double simulatedScore = text.toLowerCase().contains("critical") || text.toLowerCase().contains("not reachable") ? 9.5 : 5.0;
                    return Mono.just(String.format("{\"choices\":[{\"message\":{\"content\":\"{\\\"impactScore\\\": %s}\"}}]}", simulatedScore));
                })
                .map(response -> extractJsonFromResponse(response, "impactScore"));
    }

    // Méthode utilitaire simple pour extraire les valeurs (en production, utiliser Jackson ObjectMapper)
    private String extractJsonFromResponse(String response, String key) {
        try {
            // Extraction basique pour le POC
            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            com.fasterxml.jackson.databind.JsonNode root = mapper.readTree(response);
            String content = root.path("choices").get(0).path("message").path("content").asText();
            
            // Nettoyage au cas où OpenAI renvoie des balises Markdown
            content = content.replace("```json", "").replace("```", "").trim();
            com.fasterxml.jackson.databind.JsonNode contentNode = mapper.readTree(content);
            
            if (key.equals("category")) {
                return contentNode.path("category").asText();
            } else if (key.equals("severity")) {
                 return contentNode.path("severity").asText();
            } else if (key.equals("impactScore")) {
                return contentNode.path("impactScore").asText();
            }
            return content;
        } catch (Exception e) {
            return "{\"error\": \"Extraction failed\"}";
        }
    }
}
