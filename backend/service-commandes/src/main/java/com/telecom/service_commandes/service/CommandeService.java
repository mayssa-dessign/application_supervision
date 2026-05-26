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
                "tauxSucces", Math.round(taux) + "%");
    }

    // ==================== PAR ACTION ====================
    public List<Commande> getByActionCode(String actionCode) {
        return repo.findByActionCode(actionCode);
    }

    public Map<String, Object> getStatsByAction(String actionCode) {
        long total = repo.countByActionCode(actionCode);
        long succes = repo.countByActionCodeAndStatut(actionCode, "Passed");
        long echecs = total - succes;
        return Map.of(
                "actionCode", actionCode,
                "total", total,
                "succes", succes,
                "echecs", echecs);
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
        long succes = repo.countByMicroserviceAndStatut(microservice, "Passed");
        return Map.of(
                "microservice", microservice,
                "total", total,
                "succes", succes,
                "echecs", total - succes);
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

    // ==================== SNAPSHOT POUR RCA IA ====================
    public List<Map<String, Object>> getSnapshot() {
        List<Commande> all = repo.findAll();
        Map<String, Map<String, long[]>> statsMap = new HashMap<>();

        for (Commande c : all) {
            String m = c.getRequest() != null ? c.getRequest().getMarket() : c.getMarket();
            String a = c.getRequest() != null ? c.getRequest().getActionCode() : c.getActionCode();
            String s = c.getResult() != null ? c.getResult().getStatus() : c.getStatus();

            if (m == null || a == null)
                continue;

            statsMap.putIfAbsent(m, new HashMap<>());
            statsMap.get(m).putIfAbsent(a, new long[2]);

            statsMap.get(m).get(a)[0]++; // Total
            if ("Failed".equalsIgnoreCase(s)) {
                statsMap.get(m).get(a)[1]++; // Failed
            }
        }

        List<Map<String, Object>> results = new ArrayList<>();
        for (String m : statsMap.keySet()) {
            for (String a : statsMap.get(m).keySet()) {
                long total = statsMap.get(m).get(a)[0];
                long echecs = statsMap.get(m).get(a)[1];
                double taux = total > 0 ? ((double) echecs / total) * 100 : 0;

                results.add(Map.of(
                        "marche", m,
                        "action", a,
                        "total", total,
                        "echecs", echecs,
                        "tauxEchecPourcent", Math.round(taux * 10.0) / 10.0));
            }
        }
        return results;
    }
}