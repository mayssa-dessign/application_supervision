package com.telecom.service_alertes.repository;

import com.telecom.service_alertes.model.AlertRule;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface AlertRuleRepository extends MongoRepository<AlertRule, String> {
    Optional<AlertRule> findByType(String type);
}
