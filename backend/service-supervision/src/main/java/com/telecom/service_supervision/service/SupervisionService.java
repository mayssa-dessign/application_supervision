package com.telecom.service_supervision.service;

import com.telecom.service_supervision.dto.PrometheusResponse;
import com.telecom.service_supervision.model.Incident;
import com.telecom.service_supervision.model.InstanceStatus;
import com.telecom.service_supervision.repository.IncidentRepository;
import com.telecom.service_supervision.repository.InstanceStatusRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class SupervisionService {

    private final InstanceStatusRepository instanceRepository;
    private final IncidentRepository incidentRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.prometheus.url}")
    private String prometheusUrl;

    @Scheduled(fixedRateString = "${app.supervision.rate}")
    public void checkInstancesStatus() {
        log.info("Checking instances status from Prometheus...");
        try {
            PrometheusResponse response = restTemplate.getForObject(prometheusUrl, PrometheusResponse.class);
            if (response != null && "success".equals(response.getStatus())) {
                List<PrometheusResponse.Result> results = response.getData().getResult();
                for (PrometheusResponse.Result res : results) {
                    processMetricResult(res);
                }
            }
        } catch (Exception e) {
            log.error("Error polling Prometheus: {}", e.getMessage());
        }
    }

    private void processMetricResult(PrometheusResponse.Result result) {
        String serviceName = result.getMetric().getApplication();
        if (serviceName == null) serviceName = result.getMetric().getJob();
        String instanceUrl = result.getMetric().getInstance();
        String value = (String) result.getValue().get(1);
        String status = "1".equals(value) ? "UP" : "DOWN";

        log.info("Service: {}, Instance: {}, Status: {}", serviceName, instanceUrl, status);

        // Update Instance Status
        InstanceStatus instance = instanceRepository.findByServiceNameAndInstanceUrl(serviceName, instanceUrl)
                .orElse(new InstanceStatus());
        instance.setServiceName(serviceName);
        instance.setInstanceUrl(instanceUrl);
        instance.setStatus(status);
        instance.setLastChecked(LocalDateTime.now());
        instanceRepository.save(instance);

        // Handle Incidents
        handleIncident(serviceName, instanceUrl, status);
    }

    private void handleIncident(String serviceName, String instanceUrl, String status) {
        if ("DOWN".equals(status)) {
            // Check if there is already an ongoing incident
            if (incidentRepository.findFirstByServiceNameAndStatusOrderByStartTimeDesc(serviceName, "ONGOING").isEmpty()) {
                Incident incident = new Incident();
                incident.setServiceName(serviceName);
                incident.setInstanceUrl(instanceUrl);
                incident.setStartTime(LocalDateTime.now());
                incident.setStatus("ONGOING");
                incidentRepository.save(incident);
                log.warn("New Incident detected for service: {}", serviceName);
            }
        } else if ("UP".equals(status)) {
            // Check if there was an ongoing incident to resolve
            incidentRepository.findFirstByServiceNameAndStatusOrderByStartTimeDesc(serviceName, "ONGOING")
                    .ifPresent(incident -> {
                        incident.setEndTime(LocalDateTime.now());
                        incident.setStatus("RESOLVED");
                        incidentRepository.save(incident);
                        log.info("Incident resolved for service: {}", serviceName);
                    });
        }
    }
}
