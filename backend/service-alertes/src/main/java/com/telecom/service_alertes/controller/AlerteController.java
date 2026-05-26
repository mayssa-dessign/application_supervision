package com.telecom.service_alertes.controller;

import com.telecom.service_alertes.model.Alerte;
import com.telecom.service_alertes.service.AlerteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/alertes")
@CrossOrigin(origins = "*")
public class AlerteController {

    @Autowired
    private AlerteService alerteService;

    // Toutes les alertes
    @GetMapping
    public ResponseEntity<List<Alerte>> getAllAlertes() {
        return ResponseEntity.ok(alerteService.getAllAlertes());
    }

    // Alertes actives
    @GetMapping("/actives")
    public ResponseEntity<List<Alerte>> getAlertesActives() {
        return ResponseEntity.ok(alerteService.getAlertesActives());
    }

    // Par type
    @GetMapping("/type/{type}")
    public ResponseEntity<List<Alerte>> getByType(@PathVariable String type) {
        return ResponseEntity.ok(alerteService.getAlertesByType(type));
    }

    // Par sévérité
    @GetMapping("/severite/{severite}")
    public ResponseEntity<List<Alerte>> getBySeverite(@PathVariable String severite) {
        return ResponseEntity.ok(alerteService.getAlertesBySeverite(severite));
    }

    // Stats
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getStats() {
        return ResponseEntity.ok(alerteService.getStats());
    }

    // Déclencher vérification manuelle
    @PostMapping("/verifier")
    public ResponseEntity<?> verifierManuellement() {
        alerteService.verifierServicesDown();
        alerteService.verifierSeuilEchecs();
        return ResponseEntity.ok(Map.of("message", "Vérification effectuée !"));
    }

    // Acquitter une alerte
    @PutMapping("/{id}/acquitter")
    public ResponseEntity<Alerte> acquitter(@PathVariable String id) {
        Alerte acquittee = alerteService.acquitterAlerte(id);
        if (acquittee != null) {
            return ResponseEntity.ok(acquittee);
        }
        return ResponseEntity.notFound().build();
    }
}