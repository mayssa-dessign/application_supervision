package com.telecom.service_alertes.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.telecom.service_alertes.model.AlertEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
@Slf4j
public class TestKafkaController {

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @PostMapping("/kafka")
    public String sendTestAlert(@RequestBody AlertEvent alert) {
        try {
            String jsonMessage = objectMapper.writeValueAsString(alert);
            kafkaTemplate.send("alerts", jsonMessage);
            log.info("Test Alert envoyée à Kafka (Topic: alerts) : {}", jsonMessage);
            return "Alerte de test envoyée avec succès dans Kafka ! Vérifiez la console pour l'enrichissement par l'IA.";
        } catch (Exception e) {
            log.error("Erreur lors de l'envoi de l'alerte de test : ", e);
            return "Erreur lors de l'envoi : " + e.getMessage();
        }
    }
}
