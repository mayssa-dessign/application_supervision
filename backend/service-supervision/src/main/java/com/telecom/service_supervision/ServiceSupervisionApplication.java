package com.telecom.service_supervision;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class ServiceSupervisionApplication {
    public static void main(String[] args) {
        SpringApplication.run(ServiceSupervisionApplication.class, args);
    }
}
