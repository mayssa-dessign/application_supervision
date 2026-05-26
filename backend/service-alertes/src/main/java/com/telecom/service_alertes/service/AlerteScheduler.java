package com.telecom.service_alertes.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@EnableScheduling
public class AlerteScheduler {

    @Autowired
    private AlerteService alerteService;

    // Vérifier les services DOWN toutes les 30 secondes
    @Scheduled(fixedRate = 30000)
    public void verifierServicesDown() {
        System.out.println("🔍 Vérification des services DOWN...");
        alerteService.verifierServicesDown();
    }

    // Vérifier le seuil d'échecs toutes les 60 secondes
    @Scheduled(fixedRate = 60000)
    public void verifierSeuilEchecs() {
        System.out.println("🔍 Vérification du seuil d'échecs...");
        alerteService.verifierSeuilEchecs();
    }
}