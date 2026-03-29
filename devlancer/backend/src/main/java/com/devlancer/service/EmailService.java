package com.devlancer.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {
    private final JavaMailSender mailSender;

    public EmailService(ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.mailSender = mailSenderProvider.getIfAvailable();
    }

    public void sendOtpEmail(String toEmail, String recipientName, String otp, long expiresInMinutes) {
        String safeName = (recipientName == null || recipientName.isBlank()) ? "there" : recipientName;
        String subject = "DevLancer Password Reset OTP";
        String body = """
                Hello %s,

                We received a request to reset your DevLancer password.

                Your one-time password (OTP) is: %s

                This OTP expires in %d minutes.
                If you did not request this, you can ignore this email.

                Regards,
                DevLancer Support Team
                """.formatted(safeName, otp, expiresInMinutes);

        if (mailSender == null) {
            log.warn("JavaMailSender not configured. OTP for {} is {}", toEmail, otp);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(toEmail);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
        } catch (Exception ex) {
            log.error("Failed to send OTP email to {}", toEmail, ex);
            throw new IllegalArgumentException("Unable to send OTP email right now. Please try again.");
        }
    }
}
