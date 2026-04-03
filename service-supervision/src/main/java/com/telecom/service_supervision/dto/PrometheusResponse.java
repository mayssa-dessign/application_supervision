package com.telecom.service_supervision.dto;

import lombok.Data;
import java.util.List;

@Data
public class PrometheusResponse {
    private String status;
    private DataContent data;

    @Data
    public static class DataContent {
        private String resultType;
        private List<Result> result;
    }

    @Data
    public static class Result {
        private Metric metric;
        private List<Object> value; // [timestamp, "value"]
    }

    @Data
    public static class Metric {
        private String __name__;
        private String application;
        private String instance;
        private String job;
    }
}
