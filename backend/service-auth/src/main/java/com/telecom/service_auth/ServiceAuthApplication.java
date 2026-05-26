package com.telecom.service_auth;

import com.telecom.service_auth.model.User;
import com.telecom.service_auth.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@SpringBootApplication
public class ServiceAuthApplication {

	public static void main(String[] args) {
		SpringApplication.run(ServiceAuthApplication.class, args);
	}

	@Bean
	CommandLineRunner init(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			// Nettoyage des doublons pour repartir sur une base propre
			userRepository.findByEmail("admin@telecom.tn").ifPresent(u -> userRepository.delete(u));
			userRepository.findByUsername("admin").ifPresent(u -> userRepository.delete(u));

			User admin = new User();
			admin.setUsername("admin");
			admin.setEmail("admin@telecom.tn");
			admin.setPassword(passwordEncoder.encode("admin123"));
			admin.setFullName("Administrateur Global");
			admin.setStatus("ACTIVE");
			admin.setDepartment("Supervision NOC");
			admin.setLastLogin(LocalDateTime.now());
			
			Set<String> roles = new HashSet<>();
			roles.add("ROLE_ADMIN");
			admin.setRoles(roles);
			
			userRepository.save(admin);
			System.out.println(">>> Utilisateur Admin RECREE proprement avec profil complet : admin@telecom.tn / admin123");
		};
	}
}
