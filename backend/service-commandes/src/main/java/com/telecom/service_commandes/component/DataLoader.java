package com.telecom.service_commandes.component;

import com.telecom.service_commandes.model.Commande;
import com.telecom.service_commandes.repository.CommandeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.UUID;

@Component
public class DataLoader implements CommandLineRunner {

    @Autowired
    private CommandeRepository repository;

    @Override
    public void run(String... args) throws Exception {

        System.out.println("✅ DataLoader : Utilisation des données réelles de MongoDB Compass (" + repository.count()
                + " commandes).");
    }

}
