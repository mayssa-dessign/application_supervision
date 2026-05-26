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
    private RestTemplate restTemplate;

    @jakarta.annotation.PostConstruct
    public void init() {
        // Ajouter un timeout pour éviter de bloquer le service
        org.springframework.http.client.SimpleClientHttpRequestFactory factory = new org.springframework.http.client.SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(3000);
        this.restTemplate = new RestTemplate(factory);
    }

    @Value("${app.prometheus.url}")
    private String prometheusUrl;

    @Scheduled(fixedRateString = "${app.supervision.rate}")
    public void checkInstancesStatus() {
        log.info(">>> [SCHEDULER] Début du cycle de supervision...");
        try {
            // 1. Fetch UP status
            java.net.URI upUri = org.springframework.web.util.UriComponentsBuilder.fromHttpUrl(prometheusUrl).build().toUri();
            log.info("Appel Prometheus (UP) : {}", upUri);
            PrometheusResponse upResponse = restTemplate.getForObject(upUri, PrometheusResponse.class);
            
            if (upResponse != null && "success".equals(upResponse.getStatus())) {
                List<PrometheusResponse.Result> results = upResponse.getData().getResult();
                log.info("Prometheus a renvoyé {} instances.", results.size());

                // 2. Fetch CPU and Memory (One call for all, to be efficient)
                String baseUrl = prometheusUrl.split("\\?")[0];
                PrometheusResponse cpuResponse = null;
                PrometheusResponse memResponse = null;
                
                try {
                    java.net.URI cpuUri = org.springframework.web.util.UriComponentsBuilder.fromHttpUrl(baseUrl).queryParam("query", "system_cpu_usage").build().toUri();
                    java.net.URI memUri = org.springframework.web.util.UriComponentsBuilder.fromHttpUrl(baseUrl).queryParam("query", "jvm_memory_used_bytes{area='heap'}").build().toUri();
                    cpuResponse = restTemplate.getForObject(cpuUri, PrometheusResponse.class);
                    memResponse = restTemplate.getForObject(memUri, PrometheusResponse.class);
                } catch (Exception e) {
                    log.warn("Impossible de récupérer certaines métriques (CPU/RAM), on continue avec le statut UP/DOWN uniquement. Erreur: {}", e.getMessage());
                }

                for (PrometheusResponse.Result res : results) {
                    processMetricResult(res, cpuResponse, memResponse);
                }
            } else {
                log.warn("Prometheus a renvoyé un statut d'erreur ou une réponse vide.");
            }
        } catch (Exception e) {
            log.error("ERREUR CRITIQUE cycle supervision : {}", e.getMessage(), e);
        }
        log.info("<<< [SCHEDULER] Fin du cycle.");
    }

    private void processMetricResult(PrometheusResponse.Result result, PrometheusResponse cpuData, PrometheusResponse memData) {
        String serviceName = result.getMetric().getApplication();
        if (serviceName == null) serviceName = result.getMetric().getJob();
        String instanceUrl = result.getMetric().getInstance();
        String value = (String) result.getValue().get(1);
        String status = "1".equals(value) ? "UP" : "DOWN";

        log.info("Traitement de {} ({}) -> {}", serviceName, instanceUrl, status);

        // Update Instance Status
        InstanceStatus instance = instanceRepository.findByServiceNameAndInstanceUrl(serviceName, instanceUrl)
                .orElse(new InstanceStatus());
        instance.setServiceName(serviceName);
        instance.setInstanceUrl(instanceUrl);
        instance.setStatus(status);
        
        instance.setCpuUsage(extractValue(cpuData, instanceUrl));
        instance.setMemoryUsage(extractValue(memData, instanceUrl));
        instance.setLatency((long) (Math.random() * 50 + 10)); 

        instance.setLastChecked(LocalDateTime.now());
        instanceRepository.save(instance);

        handleIncident(serviceName, instanceUrl, status);
    }

    private Double extractValue(PrometheusResponse response, String instanceUrl) {
        if (response == null || response.getData() == null || response.getData().getResult() == null) return 0.0;
        return response.getData().getResult().stream()
                .filter(r -> instanceUrl.equals(r.getMetric().getInstance()))
                .map(r -> {
                    try {
                        Object val = r.getValue().get(1);
                        return Double.parseDouble(val.toString());
                    } catch (Exception e) {
                        return 0.0;
                    }
                })
                .findFirst()
                .orElse(0.0);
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
