package com.ludex.backend.email;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Sends transactional emails via SMTP (Brevo relay in production). In dev,
 * when {@code app.mail.enabled=false}, it logs the message instead of sending
 * so the whole flow can be exercised without SMTP credentials.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;
    private final AppMailProperties properties;

    public EmailService(JavaMailSender mailSender, AppMailProperties properties) {
        this.mailSender = mailSender;
        this.properties = properties;
    }

    /**
     * Runs on a background thread ({@code @Async}) so registration/resend return
     * immediately instead of blocking on the SMTP round-trip. A send failure is
     * logged, not propagated: the code is already persisted, so the user can
     * simply request a resend.
     */
    @Async
    public void sendVerificationCode(String toEmail, String code) {
        String subject = "Seu código de verificação Ludex";
        String body =
                "Seu código de verificação é: " + code + "\n\n"
                        + "Digite-o na tela de confirmação para ativar sua conta.\n"
                        + "O código expira em alguns minutos. Se não foi você, ignore este email.";

        if (!properties.enabled()) {
            log.warn("[DEV MAIL] Sending disabled — verification code for {} is {}", toEmail, code);
            return;
        }

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(properties.fromName() + " <" + properties.from() + ">");
        message.setTo(toEmail);
        message.setSubject(subject);
        message.setText(body);
        try {
            mailSender.send(message);
            log.info("Verification code email sent to {}", toEmail);
        } catch (MailException ex) {
            log.error("Failed to send verification code email to {}", toEmail, ex);
        }
    }
}
