package com.telecom.service_supervision.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Document(collection = "instance_status")
public class InstanceStatus {
    @Id
    private String id;
    private String serviceName;
    private String instanceUrl;
    private String status; // UP or DOWN
    private Double cpuUsage;
    private Double memoryUsage;
    private Long latency;
    private LocalDateTime lastChecked;
}
