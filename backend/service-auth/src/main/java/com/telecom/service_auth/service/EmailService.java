package com.telecom.service_auth.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${app.mail.redirect-to:}")
    private String redirectTo;

    private String resolveRecipient(String originalTo) {
        if (redirectTo != null && !redirectTo.trim().isEmpty()) {
            return redirectTo;
        }
        return originalTo;
    }

    public void sendInvitationEmail(String toEmail, String username, String setPasswordLink) {
        String finalRecipient = resolveRecipient(toEmail);
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("noreply@NETPLUSE.telecom.tn");
        message.setTo(finalRecipient);
        message.setSubject("Bienvenue sur NETPLUSE - Configurez votre accès");

        String content = "Bonjour " + username + ",\n\n"
                + "Votre compte d'accès à la plateforme de supervision NETPLUSE a été créé.\n\n"
                + "Pour des raisons de sécurité, veuillez cliquer sur le lien ci-dessous pour choisir votre mot de passe :\n\n"
                + setPasswordLink + "\n\n"
                + "Une fois votre mot de passe configuré, vous pourrez vous connecter à tout moment sur : http://localhost:5173/login\n\n"
                + "Cordialement,\n"
                + "L'équipe Administration NETPLUSE";

        message.setText(content);
        mailSender.send(message);

        System.out.println(">>> E-mail d'invitation sécurisé envoyé à : " + finalRecipient
                + (finalRecipient.equals(toEmail) ? "" : " (Redirigé de: " + toEmail + ")"));
    }

    public void sendOtpEmail(String toEmail, String code) {
        String finalRecipient = resolveRecipient(toEmail);
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("security@NETPLUSE.telecom.tn");
        message.setTo(finalRecipient);
        message.setSubject("NETPLUSE - Votre code de sécurité de connexion");

        String content = "Bonjour,\n\n"
                + "Quelqu'un tente de se connecter à votre compte NETPLUSE.\n"
                + "Voici votre code de sécurité à usage unique :\n\n"
                + "CODE : " + code + "\n\n"
                + "Ce code expirera dans 5 minutes.\n"
                + "Si vous n'êtes pas à l'origine de cette demande, veuillez ignorer cet e-mail.\n\n"
                + "L'équipe de Sécurité NETPLUSE";

        message.setText(content);
        mailSender.send(message);
        System.out.println(">>> Code OTP [" + code + "] envoyé à : " + finalRecipient
                + (finalRecipient.equals(toEmail) ? "" : " (Redirigé de: " + toEmail + ")"));
    }

    public void sendResetPasswordEmail(String toEmail, String resetLink) {
        String finalRecipient = resolveRecipient(toEmail);
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("security@NETPLUSE.telecom.tn");
        message.setTo(finalRecipient);
        message.setSubject("NETPLUSE - Réinitialisation de votre mot de passe");

        String content = "Bonjour,\n\n"
                + "Vous avez demandé la réinitialisation de votre mot de passe pour votre compte NETPLUSE.\n"
                + "Veuillez cliquer sur le lien ci-dessous pour choisir un nouveau mot de passe :\n\n"
                + resetLink + "\n\n"
                + "Si vous n'êtes pas à l'origine de cette demande, vous pouvez ignorer cet e-mail en toute sécurité.\n\n"
                + "Cordialement,\n"
                + "L'équipe de Sécurité NETPLUSE";

        message.setText(content);
        mailSender.send(message);
        System.out.println(">>> Lien de reset envoyé à : " + finalRecipient
                + (finalRecipient.equals(toEmail) ? "" : " (Redirigé de: " + toEmail + ")"));
    }
}
