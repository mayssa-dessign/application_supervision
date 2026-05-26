package com.telecom.service_alertes.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class EnrichedAlert {
    private String message;
    private String service;
    private String category;
    private String severity;
    private double impactScore;
    private String incidentId;
}