package com.telecom.service_commandes.controller;

import com.telecom.service_commandes.model.Commande;
import com.telecom.service_commandes.service.CommandeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@CrossOrigin(origins = "*")
public class CommandeController {

    @Autowired
    private CommandeService service;

    // ==================== ENDPOINTS ORIGINAUX ====================

    @GetMapping("/api/commandes/stats")
    public ResponseEntity<?> getStats() {
        return ResponseEntity.ok(service.getTauxSuccesEchec());
    }

    @GetMapping("/api/commandes/stats/{marche}")
    public ResponseEntity<?> getStatsByMarche(@PathVariable String marche) {
        return ResponseEntity.ok(service.getStatsByMarche(marche));
    }

    @GetMapping("/api/commandes/marche/{marche}")
    public ResponseEntity<List<Commande>> getByMarche(@PathVariable String marche) {
        return ResponseEntity.ok(service.getByMarche(marche));
    }

    @PostMapping("/api/commandes")
    public ResponseEntity<Commande> createCommande(@RequestBody Commande commande) {
        return ResponseEntity.ok(service.createCommande(commande));
    }

    @GetMapping("/api/commandes")
    public ResponseEntity<List<Commande>> getAllCommandes() {
        return ResponseEntity.ok(service.getAllCommandes());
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
                    serie.put("datapoints", buildDatapoints(service.getStatsByMarche("default")));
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