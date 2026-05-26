package com.telecom.service_alertes.model;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "alertes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Alerte {

    public enum Priorite {
        BASSE, MOYENNE, HAUTE, CRITIQUE
    }

    @Id
    private String id;

    private String type;         // SERVICE_DOWN, SEUIL_ECHECS
    private String serviceName;  // service concerné
    private String message;      // description de l'alerte
    private String severite;     // Utilisé pour le style (ex: danger, warning)
    private Priorite priorite;   // Utilisé pour la logique d'email
    private String statut;       // ACTIVE, RESOLUE
    private LocalDateTime dateCreation;
    private LocalDateTime dateResolution;
    private Integer nombreEchecs; // pour les alertes de seuil
    
    // Champs IA (Point 7.2)
    private String category;
    private Double impactScore;
    private String incidentId;

    private boolean seen = false;
}