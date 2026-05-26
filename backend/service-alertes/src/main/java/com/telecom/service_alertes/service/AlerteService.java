package com.telecom.service_alertes.service;

import com.telecom.service_alertes.model.Alerte;
import com.telecom.service_alertes.repository.AlerteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.kafka.core.KafkaTemplate;
import java.time.LocalDateTime;
import java.util.*;
import com.telecom.service_alertes.model.EnrichedAlert;

@Service
public class AlerteService {

    @Autowired
    private AlerteRepository alerteRepository;

    @Autowired
    private com.telecom.service_alertes.repository.AlertRuleRepository ruleRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private KafkaTemplate<String, String> kafkaTemplate;

    @Value("${app.seuil.echecs:3}")
    private int seuilEchecs;

    @Value("${app.services.commandes.url:http://localhost:8081}")
    private String serviceCommandesUrl;

    @Value("${app.services.supervision.url:http://localhost:8083}")
    private String serviceSupervisionUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    // ==================== VÉRIFICATION SERVICES DOWN ====================

    public void verifierServicesDown() {
        try {
            Map[] rawStatuses = restTemplate.getForObject(
                serviceSupervisionUrl + "/api/supervision/status",
                Map[].class);

            if (rawStatuses == null) return;

            for (Map status : Arrays.asList(rawStatuses)) {
                String serviceName = (String) status.get("serviceName");
                String etat = (String) status.get("status");

                if ("DOWN".equals(etat)) {
                    creerAlerteServiceDown(serviceName);
                } else {
                    resoudreAlerteServiceDown(serviceName);
                }
            }
        } catch (Exception e) {
            System.err.println("❌ Erreur lors de la vérification des services : " + e.getMessage());
        }
    }

    private void creerAlerteServiceDown(String serviceName) {
        List<Alerte> existantes = alerteRepository
            .findByServiceNameAndTypeAndStatut(serviceName, "SERVICE_DOWN", "ACTIVE");

        if (existantes.isEmpty()) {
            try {
                String rawAlertJson = String.format(
                    "{\"service\":\"%s\", \"message\":\"Le service %s est DOWN !\", \"severity\":\"CRITIQUE\"}",
                    serviceName, serviceName
                );
                kafkaTemplate.send("alerts", rawAlertJson);
                System.out.println("📡 Panne détectée (" + serviceName + ") : Envoi à l'IA pour analyse d'impact...");
            } catch (Exception e) {
                System.err.println("❌ Erreur envoi Kafka : " + e.getMessage());
            }
        }
    }

    private void resoudreAlerteServiceDown(String serviceName) {
        // Résoudre uniquement les alertes SERVICE_DOWN automatiquement
        List<Alerte> actives = alerteRepository
            .findByServiceNameAndTypeAndStatut(serviceName, "SERVICE_DOWN", "ACTIVE");

        for (Alerte alerte : actives) {
            alerte.setStatut("RESOLUE");
            alerte.setDateResolution(LocalDateTime.now());
            alerteRepository.save(alerte);
            System.out.println("✅ Alerte résolue : " + serviceName + " est de nouveau UP.");
        }

        // Les alertes AI_ANALYSIS restent actives jusqu'à acquittement manuel par l'admin
    }

    // ==================== VÉRIFICATION SEUIL ÉCHECS ====================

    public void verifierSeuilEchecs() {
        try {
            Map stats = restTemplate.getForObject(
                serviceCommandesUrl + "/api/commandes/stats",
                Map.class);

            if (stats != null && stats.containsKey("echecs")) {
                long echecs = Long.parseLong(stats.get("echecs").toString());

                int currentSeuil = ruleRepository.findByType("SEUIL_ECHECS")
                        .map(r -> r.getThreshold().intValue())
                        .orElse(seuilEchecs);

                if (echecs >= currentSeuil) {
                    creerAlerteSeuilEchecs(echecs, currentSeuil);
                } else {
                    resoudreAlerteSeuilEchecs();
                }
            }
        } catch (Exception e) {
            System.err.println("❌ Erreur lors de la vérification du seuil d'échecs : " + e.getMessage());
        }
    }

    private void creerAlerteSeuilEchecs(long nombreEchecs, int currentSeuil) {
        // Vérifier les deux types pour éviter le cycle
        List<Alerte> existantes = alerteRepository
            .findByServiceNameAndTypeAndStatut("service-commandes", "SEUIL_ECHECS", "ACTIVE");

        List<Alerte> existantesIA = alerteRepository
            .findByServiceNameAndTypeAndStatut("service-commandes", "AI_ANALYSIS", "ACTIVE");

        if (!existantes.isEmpty() || !existantesIA.isEmpty()) {
            System.out.println("⚠️ Alerte seuil déjà active - ignorée.");
            return;
        }

        try {
            String rawAlertJson = String.format(
                "{\"service\":\"service-commandes\", \"message\":\"Taux d'échecs élevé (%d/%d)\", \"severity\":\"HAUTE\"}",
                nombreEchecs, currentSeuil
            );
            kafkaTemplate.send("alerts", rawAlertJson);
            System.out.println("⚠️ Seuil échecs atteint : Envoi à l'IA pour analyse RCA...");
        } catch (Exception e) {
            System.err.println("❌ Erreur envoi Kafka (seuil) : " + e.getMessage());
        }
    }

    private void resoudreAlerteSeuilEchecs() {
        List<Alerte> actives = alerteRepository
            .findByServiceNameAndTypeAndStatut("service-commandes", "SEUIL_ECHECS", "ACTIVE");

        for (Alerte alerte : actives) {
            alerte.setStatut("RESOLUE");
            alerte.setDateResolution(LocalDateTime.now());
            alerteRepository.save(alerte);
            System.out.println("✅ Alerte résolue : Le taux d'échecs est redevenu normal.");
        }
    }

    // ==================== SAUVEGARDE ALERTE IA + ENVOI EMAIL ====================

    public void sauvegarderAlerteIA(EnrichedAlert enriched) {
        // Ne pas créer si une alerte active existe déjà pour ce service
        List<Alerte> existantes = alerteRepository
            .findByServiceNameAndTypeAndStatut(enriched.getService(), "AI_ANALYSIS", "ACTIVE");

        if (!existantes.isEmpty()) {
            System.out.println("⚠️ Alerte déjà active pour " + enriched.getService() + " - ignorée.");
            return;
        }

        Alerte alerte = new Alerte();
        alerte.setServiceName(enriched.getService());
        alerte.setMessage(enriched.getMessage());
        alerte.setType("AI_ANALYSIS");
        alerte.setSeverite(enriched.getSeverity().toLowerCase());
        alerte.setStatut("ACTIVE");
        alerte.setDateCreation(LocalDateTime.now());
        alerte.setCategory(enriched.getCategory());
        alerte.setImpactScore(enriched.getImpactScore());
        alerte.setIncidentId(enriched.getIncidentId());

        alerteRepository.save(alerte);
        System.out.println("🤖 IA : Alerte intelligente sauvegardée (INC=" + enriched.getIncidentId() + ")");

        // Envoi email une seule fois
        emailService.envoyerAlerte(alerte);
    }

    // ==================== CRUD & UTILS ====================

    public List<Alerte> getAllAlertes() {
        return alerteRepository.findAll();
    }

    public List<Alerte> getAlertesActives() {
        return alerteRepository.findByStatut("ACTIVE");
    }

    public List<Alerte> getAlertesByType(String type) {
        return alerteRepository.findByType(type);
    }

    public List<Alerte> getAlertesBySeverite(String severite) {
        return alerteRepository.findBySeverite(severite);
    }

    public Alerte acquitterAlerte(String id) {
        return alerteRepository.findById(id).map(alerte -> {
            alerte.setStatut("RESOLUE");
            alerte.setDateResolution(LocalDateTime.now());
            alerte.setSeen(true);
            return alerteRepository.save(alerte);
        }).orElse(null);
    }

    public Map<String, Long> getStats() {
        long total = alerteRepository.count();
        long actives = alerteRepository.countByStatut("ACTIVE");
        long resolues = alerteRepository.countByStatut("RESOLUE");
        long critiques = alerteRepository.countByTypeAndStatut("SERVICE_DOWN", "ACTIVE");
        return Map.of(
            "total", total,
            "actives", actives,
            "resolues", resolues,
            "critiques", critiques
        );
    }
}