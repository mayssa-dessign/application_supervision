package com.telecom.service_commandes.service;

import com.telecom.service_commandes.model.Commande;
import com.telecom.service_commandes.repository.CommandeRepository;
import io.micrometer.core.instrument.Gauge;
import io.micrometer.core.instrument.MeterRegistry;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class CommandeService {

    @Autowired
    private CommandeRepository repo;

    @Autowired
    private MeterRegistry meterRegistry;

    // ==================== MÉTRIQUES PROMETHEUS ====================
    @PostConstruct
    public void initMetrics() {
        registerGauge("GSM", "Passed");
        registerGauge("GSM", "Failed");
        registerGauge("ADSL", "Passed");
        registerGauge("ADSL", "Failed");
    }

    private void registerGauge(String market, String status) {
        Gauge.builder("commandes.stats", repo, r -> r.countByMarcheAndStatut(market, status))
             .tag("marche", market)
             .tag("status", status)
             .description("Statistiques des commandes par marché et statut")
             .register(meterRegistry);
    }

    // ==================== STATS GÉNÉRALES ====================
    public Map<String, Long> getTauxSuccesEchec() {
        long succes = repo.countByStatut("Passed");
        long echecs = repo.countByStatut("Failed");
        return Map.of("succes", succes, "echecs", echecs, "total", succes + echecs);
    }

    // ==================== PAR MARCHÉ ====================
    public List<Commande> getByMarche(String marche) {
        return repo.findByMarche(marche);
    }

    public Map<String, Object> getStatsByMarche(String marche) {
        long succes = repo.countByMarcheAndStatut(marche, "Passed");
        long echecs = repo.countByMarcheAndStatut(marche, "Failed");
        long total = succes + echecs;
        double taux = total > 0 ? (double) succes / total * 100 : 0;
        return Map.of(
            "marche", marche,
            "succes", succes,
            "echecs", echecs,
            "total", total,
            "tauxSucces", Math.round(taux) + "%"
        );
    }

    // ==================== PAR ACTION ====================
    public List<Commande> getByActionCode(String actionCode) {
        return repo.findByActionCode(actionCode);
    }

    public Map<String, Object> getStatsByAction(String actionCode) {
        long total = repo.countByActionCode(actionCode);
        long succes = repo.findByMarcheAndStatut("GSM", "Passed").size() +
                      repo.findByMarcheAndStatut("ADSL", "Passed").size();
        return Map.of("actionCode", actionCode, "total", total);
    }

    // ==================== PAR DATE ====================
    public List<Commande> getByDateRange(LocalDateTime start, LocalDateTime end) {
        return repo.findByExecutionDateBetween(start, end);
    }

    // ==================== PAR MICROSERVICE ====================
    public List<Commande> getByMicroservice(String microservice) {
        return repo.findByMicroservice(microservice);
    }

    public Map<String, Object> getStatsByMicroservice(String microservice) {
        long total = repo.countByMicroservice(microservice);
        return Map.of("microservice", microservice, "total", total);
    }

    // ==================== PAR DURÉE ====================
    public List<Commande> getSlowCommandes(Long durationMs) {
        return repo.findByDurationGreaterThan(durationMs);
    }

    // ==================== CRUD ====================
    public Commande createCommande(Commande commande) {
        return repo.save(commande);
    }

    public List<Commande> getAllCommandes() {
        return repo.findAll();
    }
}