package com.telecom.service_alertes.controller;

import com.telecom.service_alertes.model.AlertRule;
import com.telecom.service_alertes.repository.AlertRuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rules")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AlertRuleController {

    private final AlertRuleRepository ruleRepository;

    @GetMapping
    public List<AlertRule> getAllRules() {
        return ruleRepository.findAll();
    }

    @PostMapping
    public AlertRule createOrUpdateRule(@RequestBody AlertRule rule) {
        return ruleRepository.save(rule);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AlertRule> updateRule(@PathVariable String id, @RequestBody AlertRule ruleDetails) {
        return ruleRepository.findById(id)
                .map(rule -> {
                    rule.setName(ruleDetails.getName());
                    rule.setThreshold(ruleDetails.getThreshold());
                    rule.setUnit(ruleDetails.getUnit());
                    rule.setEnabled(ruleDetails.isEnabled());
                    return ResponseEntity.ok(ruleRepository.save(rule));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRule(@PathVariable String id) {
        return ruleRepository.findById(id)
                .map(rule -> {
                    ruleRepository.delete(rule);
                    return ResponseEntity.ok().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
