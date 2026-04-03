package com.telecom.service_commandes.repository;

import com.telecom.service_commandes.model.Commande;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import org.springframework.data.mongodb.repository.Query;

@Repository
public interface CommandeRepository extends MongoRepository<Commande, String> {

    @Query("{ 'request.market' : ?0 }")
    List<Commande> findByMarche(String marche);

    @Query("{ 'result.status' : ?0 }")
    List<Commande> findByStatut(String statut);

    @Query(value = "{ 'result.status' : ?0 }", count = true)
    long countByStatut(String statut);

    @Query(value = "{ 'request.market' : ?0 }", count = true)
    long countByMarche(String marche);

    @Query(value = "{ 'request.market' : ?0, 'result.status' : ?1 }", count = true)
    long countByMarcheAndStatut(String marche, String statut);
}