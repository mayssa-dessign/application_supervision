package com.telecom.service_alertes.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "alert_rules")
public class AlertRule {
    @Id
    private String id;
    private String name;
    private String type; // e.g., SEUIL_ECHECS, SERVICE_DOWN
    private Double threshold;
    private String unit;
    private boolean enabled;
}
