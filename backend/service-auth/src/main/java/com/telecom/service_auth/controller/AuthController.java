package com.telecom.service_auth.controller;

import com.telecom.service_auth.model.User;
import com.telecom.service_auth.repository.UserRepository;
import com.telecom.service_auth.security.JwtUtils;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Map;
import java.util.Random;
import java.util.Set;
import java.util.UUID;
import com.telecom.service_auth.service.EmailService;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    EmailService emailService;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        System.out.println(">>> Tentative de login pour : " + loginRequest.getUsername());
        try {
            // Étape 1 : Vérifier uniquement le mot de passe
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

            // Si on arrive ici, le mot de passe est OK
            User user = userRepository.findByUsername(loginRequest.getUsername())
                    .or(() -> userRepository.findByEmail(loginRequest.getUsername()))
                    .orElseThrow(() -> new RuntimeException("User not found"));

            // Étape 2 : Générer un code OTP à 6 chiffres
            String otpCode = String.format("%06d", new Random().nextInt(999999));
            user.setOtpCode(otpCode);
            user.setOtpExpires(LocalDateTime.now().plusMinutes(5)); // Expire dans 5 min
            userRepository.save(user);

            // Étape 3 : Envoyer l'email
            try {
                emailService.sendOtpEmail(user.getEmail(), otpCode);
            } catch (Exception e) {
                System.err.println(">>> Erreur envoi OTP: " + e.getMessage());
            }

            System.out.println("✅ Login mdp OK, code envoyé à : " + user.getEmail());
            return ResponseEntity.ok(Map.of(
                "status", "2FA_REQUIRED",
                "message", "Un code de sécurité a été envoyé à votre adresse email.",
                "username", user.getUsername()
            ));
        } catch (org.springframework.security.authentication.BadCredentialsException e) {
            // Étape spécifique : On vérifie si l'utilisateur existe d'abord pour savoir si c'est le MDP ou le User
            boolean userExists = userRepository.existsByUsername(loginRequest.getUsername()) || 
                                userRepository.existsByEmail(loginRequest.getUsername());
            
            String errorMsg = userExists ? "Mot de passe incorrect" : "Utilisateur non trouvé";
            System.err.println("❌ Echec du login pour " + loginRequest.getUsername() + " : " + errorMsg);
            return ResponseEntity.status(401).body(Map.of("message", errorMsg));
        } catch (Exception e) {
            System.err.println("❌ Erreur technique pour " + loginRequest.getUsername() + " : " + e.getMessage());
            return ResponseEntity.status(500).body(Map.of("message", "Erreur serveur temporaire"));
        }
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String code = request.get("otpCode");

        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        if (user.getOtpCode() == null || !user.getOtpCode().equals(code)) {
            return ResponseEntity.status(401).body(Map.of("message", "Code de sécurité invalide"));
        }

        if (user.getOtpExpires().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(401).body(Map.of("message", "Le code a expiré"));
        }

        // Si tout est OK, on génère enfin le Token JWT
        // Note: On recrée une authentication manuelle car le contexte a changé
        String jwt = jwtUtils.generateJwtFromUsername(user.getUsername());
        
        // Bonus : On efface le code après usage
        user.setOtpCode(null);
        user.setOtpExpires(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
            "message", "Authentification réussie !",
            "token", jwt,
            "type", "Bearer",
            "username", user.getUsername(),
            "roles", user.getRoles()
        ));
    }


    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Username is already taken!"));
        }

        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: Email is already in use!"));
        }

        // Create new user's account
        User user = new User();
        user.setUsername(signUpRequest.getUsername());
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(encoder.encode(signUpRequest.getPassword()));

        Set<String> roles = signUpRequest.getRoles();
        if (roles == null) {
            roles = new HashSet<>();
            roles.add("ROLE_USER");
        }
        user.setRoles(roles);
        userRepository.save(user);


        return ResponseEntity.ok(Map.of("message", "User registered successfully!"));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        User user = userRepository.findByEmail(email)
                .orElse(null);

        // Par sécurité, on ne dit pas si l'email existe ou pas (on dit toujours que le mail est envoyé)
        if (user != null) {
            String token = UUID.randomUUID().toString();
            user.setResetToken(token);
            userRepository.save(user);

            String resetLink = "http://localhost:5173/reset-password?token=" + token;
            try {
                emailService.sendResetPasswordEmail(user.getEmail(), resetLink);
            } catch (Exception e) {
                System.err.println(">>> Erreur envoi reset mail: " + e.getMessage());
            }
        }

        return ResponseEntity.ok(Map.of("message", "Si cet email existe, un lien de réinitialisation vous a été envoyé."));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("password");

        User user = userRepository.findByResetToken(token)
                .orElseThrow(() -> new RuntimeException("Lien de réinitialisation invalide ou expiré"));

        user.setPassword(encoder.encode(newPassword));
        user.setResetToken(null); // On invalide le token après usage
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Mot de passe mis à jour avec succès !"));
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String currentPassword = request.get("currentPassword");
        String newPassword = request.get("newPassword");

        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        // Vérifier si l'ancien mot de passe est correct
        if (!encoder.matches(currentPassword, user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("message", "Le mot de passe actuel est incorrect"));
        }

        user.setPassword(encoder.encode(newPassword));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Votre mot de passe a été modifié avec succès !"));
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        return ResponseEntity.ok(Map.of(
                "username", user.getUsername(),
                "email", user.getEmail() != null ? user.getEmail() : "",
                "fullName", user.getFullName() != null ? user.getFullName() : "",
                "department", user.getDepartment() != null ? user.getDepartment() : "NOC Operations"
        ));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> request) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String username = authentication.getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        user.setFullName(request.get("fullName"));
        user.setEmail(request.get("email"));
        
        if (request.containsKey("department")) {
            user.setDepartment(request.get("department"));
        }

        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Profil mis à jour avec succès !"));
    }
}
