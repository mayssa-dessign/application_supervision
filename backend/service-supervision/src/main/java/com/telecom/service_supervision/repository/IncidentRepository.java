package com.telecom.service_supervision.repository;

import com.telecom.service_supervision.model.Incident;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface IncidentRepository extends MongoRepository<Incident, String> {
    Optional<Incident> findFirstByServiceNameAndStatusOrderByStartTimeDesc(String serviceName, String status);
    List<Incident> findByStatus(String status);
}
