package com.telecom.service_commandes.controller;

import com.telecom.service_commandes.model.Commande;
import com.telecom.service_commandes.service.CommandeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@CrossOrigin(origins = "*")
public class CommandeController {

    @Autowired
    private CommandeService service;

    // ==================== STATS GÉNÉRALES ====================

    @GetMapping("/api/commandes/stats")
    public ResponseEntity<?> getStats() {
        return ResponseEntity.ok(service.getTauxSuccesEchec());
    }

    @GetMapping("/api/commandes/stats/{marche}")
    public ResponseEntity<?> getStatsByMarche(@PathVariable String marche) {
        return ResponseEntity.ok(service.getStatsByMarche(marche));
    }

    // ==================== PAR MARCHÉ ====================

    @GetMapping("/api/commandes/marche/{marche}")
    public ResponseEntity<List<Commande>> getByMarche(@PathVariable String marche) {
        return ResponseEntity.ok(service.getByMarche(marche));
    }

    // ==================== PAR ACTION ====================

    @GetMapping("/api/commandes/action/{actionCode}")
    public ResponseEntity<List<Commande>> getByAction(@PathVariable String actionCode) {
        return ResponseEntity.ok(service.getByActionCode(actionCode));
    }

    @GetMapping("/api/commandes/action/{actionCode}/stats")
    public ResponseEntity<?> getStatsByAction(@PathVariable String actionCode) {
        return ResponseEntity.ok(service.getStatsByAction(actionCode));
    }

    // ==================== PAR MICROSERVICE ====================

    @GetMapping("/api/commandes/microservice/{microservice}")
    public ResponseEntity<List<Commande>> getByMicroservice(@PathVariable String microservice) {
        return ResponseEntity.ok(service.getByMicroservice(microservice));
    }

    @GetMapping("/api/commandes/microservice/{microservice}/stats")
    public ResponseEntity<?> getStatsByMicroservice(@PathVariable String microservice) {
        return ResponseEntity.ok(service.getStatsByMicroservice(microservice));
    }

    // ==================== PAR DATE ====================

    @GetMapping("/api/commandes/date")
    public ResponseEntity<List<Commande>> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime end) {
        return ResponseEntity.ok(service.getByDateRange(start, end));
    }

    // ==================== PAR DURÉE ====================

    @GetMapping("/api/commandes/slow/{durationMs}")
    public ResponseEntity<List<Commande>> getSlowCommandes(@PathVariable Long durationMs) {
        return ResponseEntity.ok(service.getSlowCommandes(durationMs));
    }

    // ==================== CRUD ====================

    @GetMapping("/api/commandes")
    public ResponseEntity<List<Commande>> getAllCommandes() {
        return ResponseEntity.ok(service.getAllCommandes());
    }

    @PostMapping("/api/commandes")
    public ResponseEntity<Commande> createCommande(@RequestBody Commande commande) {
        return ResponseEntity.ok(service.createCommande(commande));
    }

    // ==================== SNAPSHOT POUR RCA IA ====================
    @GetMapping("/api/commandes/snapshot")
    public ResponseEntity<List<Map<String, Object>>> getSnapshot() {
        return ResponseEntity.ok(service.getSnapshot());
    }

    // ==================== ENDPOINTS GRAFANA ====================

    @GetMapping("/")
    public ResponseEntity<String> grafanaHealth() {
        return ResponseEntity.ok("");
    }

    @PostMapping("/search")
    public ResponseEntity<List<String>> grafanaSearch() {
        List<String> metrics = Arrays.asList(
            "taux_succes_echec",
            "stats_par_marche"
        );
        return ResponseEntity.ok(metrics);
    }

    @PostMapping("/query")
    public ResponseEntity<List<Map<String, Object>>> grafanaQuery(
            @RequestBody Map<String, Object> body) {

        List<Map<String, Object>> result = new ArrayList<>();
        List<Map<String, Object>> targets = (List<Map<String, Object>>) body.get("targets");

        if (targets != null) {
            for (Map<String, Object> target : targets) {
                String targetName = (String) target.get("target");

                if ("taux_succes_echec".equals(targetName)) {
                    Map<String, Object> serie = new HashMap<>();
                    serie.put("target", "taux_succes_echec");
                    serie.put("datapoints", buildDatapoints(service.getTauxSuccesEchec()));
                    result.add(serie);
                }

                if ("stats_par_marche".equals(targetName)) {
                    Map<String, Object> serie = new HashMap<>();
                    serie.put("target", "stats_par_marche");
                    serie.put("datapoints", buildDatapoints(service.getStatsByMarche("GSM")));
                    result.add(serie);
                }
            }
        }

        return ResponseEntity.ok(result);
    }

    // ==================== HELPER ====================

    private List<List<Object>> buildDatapoints(Object data) {
        List<List<Object>> datapoints = new ArrayList<>();
        long timestamp = System.currentTimeMillis();

        if (data instanceof Map) {
            Map<String, Object> map = (Map<String, Object>) data;
            for (Map.Entry<String, Object> entry : map.entrySet()) {
                List<Object> point = new ArrayList<>();
                try {
                    point.add(Double.parseDouble(entry.getValue().toString()));
                } catch (NumberFormatException e) {
                    point.add(0.0);
                }
                point.add(timestamp);
                datapoints.add(point);
            }
        }

        return datapoints;
    }
}