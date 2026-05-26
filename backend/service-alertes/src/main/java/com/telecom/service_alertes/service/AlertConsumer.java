package com.telecom.service_alertes.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.telecom.service_alertes.model.AlertEvent;
import com.telecom.service_alertes.model.EnrichedAlert;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class AlertConsumer {

    private final AlerteService alerteService;
    private final OpenAIService openAIService;
    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public AlertConsumer(AlerteService alerteService,
                         OpenAIService openAIService,
                         KafkaTemplate<String, String> kafkaTemplate) {
        this.alerteService = alerteService;
        this.openAIService = openAIService;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = new ObjectMapper();
    }

    @KafkaListener(topics = "alerts", groupId = "alert-group")
    public void consume(String message) {
        log.info("📥 Message Kafka reçu dans le topic 'alerts' : {}", message);
        try {
            AlertEvent event = objectMapper.readValue(message, AlertEvent.class);

            // Fix "unknown" : s'assurer que le nom du service est correct
            String serviceName = (event.getService() != null && !event.getService().isBlank())
                ? event.getService()
                : "service-inconnu";

            String alertText = event.getMessage();

            // Appel OpenAI avec fallback automatique
            String category  = openAIService.classify(alertText).block();
            String impactStr = openAIService.evaluateImpact(alertText).block();

            double impactScore;
            try {
                impactScore = Double.parseDouble(impactStr);
            } catch (Exception e) {
                impactScore = 9.0;
            }

            // Construction de l'alerte enrichie
            EnrichedAlert enriched = new EnrichedAlert();
            enriched.setService(serviceName);
            enriched.setMessage(event.getMessage());
            enriched.setSeverity("CRITICAL");
            enriched.setCategory(category != null ? category : "Infrastructure");
            enriched.setImpactScore(impactScore);
            enriched.setIncidentId("INC-" + System.currentTimeMillis());

            // Sauvegarde MongoDB + envoi email
            alerteService.sauvegarderAlerteIA(enriched);

        } catch (Exception e) {
            log.error("❌ Erreur traitement alerte : {}", e.getMessage());
        }
    }

    @KafkaListener(topics = "alerts.enriched", groupId = "alert-enrich-group")
    public void consumeEnriched(String message) {
        log.info("🤖 Réception de l'alerte enrichie par l'IA : {}", message);
        try {
            EnrichedAlert enriched = objectMapper.readValue(message, EnrichedAlert.class);
            alerteService.sauvegarderAlerteIA(enriched);
        } catch (Exception e) {
            log.error("❌ Erreur lors de la sauvegarde de l'alerte IA : {}", e.getMessage());
        }
    }
}