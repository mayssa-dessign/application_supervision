package com.telecom.service_supervision.controller;

import com.telecom.service_supervision.model.Incident;
import com.telecom.service_supervision.model.InstanceStatus;
import com.telecom.service_supervision.repository.IncidentRepository;
import com.telecom.service_supervision.repository.InstanceStatusRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/supervision")
@RequiredArgsConstructor
@org.springframework.web.bind.annotation.CrossOrigin("*")
public class SupervisionController {

    private final InstanceStatusRepository instanceRepository;
    private final IncidentRepository incidentRepository;

    @GetMapping("/status")
    public List<InstanceStatus> getAllStatuses() {
        return instanceRepository.findAll();
    }

    @GetMapping("/incidents")
    public List<Incident> getAllIncidents() {
        return incidentRepository.findAll();
    }
}
