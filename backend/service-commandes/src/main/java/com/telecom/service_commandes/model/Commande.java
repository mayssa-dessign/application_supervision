package com.telecom.service_commandes.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "commandes")
@Data
public class Commande {

    @Id
    private String id;

    private String executionDate; // Changé de LocalDateTime à String pour supporter dd/MM/yyyy

    // Champs à la racine (Support format plat MongoDB Compass)
    private String status;
    private String actionCode;
    private String market;
    private String requestId;
    private String platformName;
    private String description;
    private String transactionId;

    private Request request;
    private Process process;
    private Timing timing;
    private Result result;
    private Error error;
    private Retry retry;

    @Data
    public static class Request {
        private String requestId;
        private String market;
        private String actionCode;
        private String msisdn;
        private String imsi;
    }

    @Data
    public static class Process {
        private String processName;
        private String microservice;
        private String topic;
    }

    @Data
    public static class Timing {
        private LocalDateTime receivedAt;
        private LocalDateTime startedAt;
        private LocalDateTime finishedAt;
        private Long durationMs;
    }

    @Data
    public static class Result {
        private String status;
        private String message;
    }

    @Data
    public static class Error {
        private String errorCode;
        private String errorMessage;
    }

    @Data
    public static class Retry {
        private Integer retryCount;
        private Boolean isRetry;
    }
}