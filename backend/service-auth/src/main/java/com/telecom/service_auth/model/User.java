package com.telecom.service_auth.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.Set;

@Document(collection = "users")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class User {
    @Id
    private String id;
    private String username;
    private String password;
    private String email;
    private String fullName;
    private String status; // ACTIVE, INACTIVE
    private String department;
    private java.time.LocalDateTime lastLogin;
    private Set<String> roles;

    // Champs pour la double authentification (2FA)
    private String otpCode;
    private java.time.LocalDateTime otpExpires;

    // Champ pour la réinitialisation de mot de passe
    private String resetToken;
}
