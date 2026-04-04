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
@Document(collection = "incidents")
public class Incident {
    @Id
    private String id;
    private String serviceName;
    private String instanceUrl;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String status; // ONGOING or RESOLVED
    private String rootCause;
}
