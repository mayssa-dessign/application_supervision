package com.telecom.service_auth.controller;

import com.telecom.service_auth.model.User;
import com.telecom.service_auth.repository.UserRepository;
import com.telecom.service_auth.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    EmailService emailService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createUser(@RequestBody User user) {
        if (userRepository.existsByUsername(user.getUsername())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Username is already taken!"));
        }

        if (userRepository.existsByEmail(user.getEmail())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Email is already in use!"));
        }

        // Configuration par défaut pour les nouveaux utilisateurs
        String tempPassword = UUID.randomUUID().toString(); // Mot de passe aléatoire temporaire
        user.setPassword(encoder.encode(tempPassword));
        user.setStatus("ACTIVE");
        
        // Génération d'un token pour qu'il puisse définir son propre MDP
        String token = UUID.randomUUID().toString();
        user.setResetToken(token);

        if (user.getRoles() == null || user.getRoles().isEmpty()) {
            user.setRoles(java.util.Set.of("ROLE_USER"));
        }
        
        userRepository.save(user);

        // Envoi de l'e-mail d'invitation avec lien de configuration
        String invitationLink = "http://localhost:5173/reset-password?token=" + token;
        try {
            emailService.sendInvitationEmail(user.getEmail(), user.getUsername(), invitationLink);
        } catch (Exception e) {
            System.err.println(">>> Erreur lors de l'envoi de l'email d'invitation : " + e.getMessage());
        }

        return ResponseEntity.ok(Map.of("message", "User created successfully and invitation email sent!"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateUser(@PathVariable String id, @RequestBody User userDetails) {
        return userRepository.findById(id)
                .map(user -> {
                    user.setUsername(userDetails.getUsername());
                    user.setEmail(userDetails.getEmail());
                    user.setDepartment(userDetails.getDepartment());
                    if (userDetails.getRoles() != null && !userDetails.getRoles().isEmpty()) {
                        user.setRoles(userDetails.getRoles());
                    }
                    userRepository.save(user);
                    return ResponseEntity.ok(Map.of("message", "User updated successfully"));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> toggleUserStatus(@PathVariable String id) {
        return userRepository.findById(id)
                .map(user -> {
                    user.setStatus("ACTIVE".equals(user.getStatus()) ? "INACTIVE" : "ACTIVE");
                    userRepository.save(user);
                    return ResponseEntity.ok(Map.of("message", "Status updated", "newStatus", user.getStatus()));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
        }
        return ResponseEntity.notFound().build();
    }
}
