package com.telecom.service_alertes.service;

import com.telecom.service_alertes.model.Alerte;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${app.alertes.email.destinataire}")
    private String defaultTo;

    @Value("${app.mail.redirect-to:}")
    private String redirectTo;

    private String resolveRecipient(String originalTo) {
        if (redirectTo != null && !redirectTo.trim().isEmpty()) {
            return redirectTo;
        }
        return originalTo;
    }

    public void envoyerAlerte(Alerte alerte) {
        String to = resolveRecipient(defaultTo);
        
        if ("votre-email@exemple.com".equals(to) || to == null) {
            System.out.println("ℹ️ Alerte '" + alerte.getType() + "' enregistrée, mais l'envoi d'email est désactivé (email par défaut utilisé).");
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject("🚨 [ALERTE " + alerte.getSeverite().toUpperCase() + "] - " + alerte.getServiceName());
        
        StringBuilder text = new StringBuilder();
        text.append("Une nouvelle alerte a été détectée sur le système de supervision :\n\n");
        text.append("Service : ").append(alerte.getServiceName()).append("\n");
        text.append("Type : ").append(alerte.getType()).append("\n");
        text.append("Sévérité : ").append(alerte.getSeverite()).append("\n");
        text.append("Message : ").append(alerte.getMessage()).append("\n");
        text.append("Date : ").append(alerte.getDateCreation()).append("\n\n");
        text.append("Veuillez vérifier le dashboard de supervision pour plus de détails.");

        message.setText(text.toString());
        
        try {
            mailSender.send(message);
            System.out.println("📧 Email d'alerte envoyé à " + to);
        } catch (Exception e) {
            System.err.println("❌ Erreur lors de l'envoi de l'email : " + e.getMessage());
        }
    }
}
