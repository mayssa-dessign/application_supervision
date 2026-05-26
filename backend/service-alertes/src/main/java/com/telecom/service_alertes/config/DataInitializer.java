package com.telecom.service_alertes.config;

import com.telecom.service_alertes.model.AlertRule;
import com.telecom.service_alertes.repository.AlertRuleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initDatabase(AlertRuleRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                    new AlertRule(null, "Taux d'échec critique GSM", "SEUIL_ECHECS", 15.0, "%", true),
                    new AlertRule(null, "Micro-service DOWN", "SERVICE_DOWN", 1.0, "instance", true),
                    new AlertRule(null, "Latence excessive", "LATENCY", 500.0, "ms", false)
                ));
                System.out.println("🌱 Base de données initialisée avec les règles par défaut.");
            }
        };
    }
}
