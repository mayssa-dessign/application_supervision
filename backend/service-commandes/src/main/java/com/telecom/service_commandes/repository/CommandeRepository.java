package com.telecom.service_commandes.repository;

import com.telecom.service_commandes.model.Commande;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.mongodb.repository.Query;

@Repository
public interface CommandeRepository extends MongoRepository<Commande, String> {

    // ==================== PAR MARCHÉ ====================
    @Query("{ $or: [ { 'request.market' : ?0 }, { 'market' : ?0 } ] }")
    List<Commande> findByMarche(String marche);

    @Query(value = "{ $or: [ { 'request.market' : ?0 }, { 'market' : ?0 } ] }", count = true)
    long countByMarche(String marche);

    // ==================== PAR STATUT ====================
    @Query("{ $or: [ { 'result.status' : ?0 }, { 'status' : ?0 } ] }")
    List<Commande> findByStatut(String statut);

    @Query(value = "{ $or: [ { 'result.status' : ?0 }, { 'status' : ?0 } ] }", count = true)
    long countByStatut(String statut);

    // ==================== PAR MARCHÉ ET STATUT ====================
    @Query(value = "{ $or: [ { 'request.market' : ?0, 'result.status' : ?1 }, { 'market' : ?0, 'status' : ?1 } ] }", count = true)
    long countByMarcheAndStatut(String marche, String statut);

    @Query("{ $or: [ { 'request.market' : ?0, 'result.status' : ?1 }, { 'market' : ?0, 'status' : ?1 } ] }")
    List<Commande> findByMarcheAndStatut(String marche, String statut);

    // ==================== PAR ACTION ====================
    @Query("{ $or: [ { 'request.actionCode' : ?0 }, { 'actionCode' : ?0 } ] }")
    List<Commande> findByActionCode(String actionCode);

    @Query(value = "{ $or: [ { 'request.actionCode' : ?0 }, { 'actionCode' : ?0 } ] }", count = true)
    long countByActionCode(String actionCode);

    @Query(value = "{ $or: [ { 'request.actionCode' : ?0, 'result.status' : ?1 }, { 'actionCode' : ?0, 'status' : ?1 } ] }", count = true)
    long countByActionCodeAndStatut(String actionCode, String statut);

    // ==================== PAR MARCHÉ ET ACTION ====================
    @Query("{ 'request.market' : ?0, 'request.actionCode' : ?1 }")
    List<Commande> findByMarcheAndAction(String marche, String actionCode);

    // ==================== PAR DATE ====================
    List<Commande> findByExecutionDateBetween(
            LocalDateTime start, LocalDateTime end);

    // ==================== PAR MICROSERVICE ====================
    @Query("{ 'process.microservice' : ?0 }")
    List<Commande> findByMicroservice(String microservice);

    @Query(value = "{ 'process.microservice' : ?0 }", count = true)
    long countByMicroservice(String microservice);

    @Query(value = "{ 'process.microservice' : ?0, 'result.status' : ?1 }", count = true)
    long countByMicroserviceAndStatut(String microservice, String statut);

    // ==================== PAR DURÉE ====================
    @Query("{ 'timing.durationMs' : { $gt : ?0 } }")
    List<Commande> findByDurationGreaterThan(Long durationMs);
}