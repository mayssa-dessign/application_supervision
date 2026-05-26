package com.telecom.service_alertes.repository;

import com.telecom.service_alertes.model.Alerte;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlerteRepository extends MongoRepository<Alerte, String> {

    // Par statut
    List<Alerte> findByStatut(String statut);

    // Par type
    List<Alerte> findByType(String type);

    // Par sévérité
    List<Alerte> findBySeverite(String severite);

    // Par service
    List<Alerte> findByServiceName(String serviceName);

    // Alertes actives par service et type
    List<Alerte> findByServiceNameAndTypeAndStatut(
        String serviceName, String type, String statut);

    // Compter alertes actives
    long countByStatut(String statut);

    // Compter par type et statut
    long countByTypeAndStatut(String type, String statut);
}