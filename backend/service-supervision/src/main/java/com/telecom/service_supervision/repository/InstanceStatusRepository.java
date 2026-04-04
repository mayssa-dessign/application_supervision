package com.telecom.service_supervision.repository;

import com.telecom.service_supervision.model.InstanceStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface InstanceStatusRepository extends MongoRepository<InstanceStatus, String> {
    Optional<InstanceStatus> findByServiceNameAndInstanceUrl(String serviceName, String instanceUrl);
}
