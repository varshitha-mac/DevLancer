package com.devlancer.service;

import com.devlancer.dto.*;
import com.devlancer.entity.PasswordResetToken;
import com.devlancer.entity.User;
import com.devlancer.repository.PasswordResetTokenRepository;
import com.devlancer.repository.UserRepository;
import com.devlancer.security.JwtUtil;
import com.devlancer.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final EmailService emailService;

    private static final long OTP_EXPIRY_MINUTES = 10;
    private static final long OTP_RESEND_COOLDOWN_SECONDS = 45;
    private final Map<String, Instant> otpRateLimit = new ConcurrentHashMap<>();

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = normalizeEmail(req.getEmail());
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalArgumentException("Email already registered");
        }
        User user = User.builder()
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .name(req.getName() != null ? req.getName().trim() : null)
                .role(req.getRole())
                .build();
        user = userRepository.save(user);
        String token = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getRole().name());
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole())
                .build();
    }

    public AuthResponse login(AuthRequest req) {
        String normalizedEmail = normalizeEmail(req.getEmail());
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or password"));
        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid email or password");
        }
        String token = jwtUtil.generateToken(user.getEmail(), user.getId(), user.getRole().name());
        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole())
                .build();
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest req) {
        String normalizedEmail = normalizeEmail(req.getEmail());
        enforceOtpRateLimit(normalizedEmail);

        // Always return success to prevent user enumeration
        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(user -> {
            resetTokenRepository.deleteByUser_Id(user.getId());

            String otp = generateSixDigitOtp();
            PasswordResetToken resetToken = PasswordResetToken.builder()
                    .token(otp)
                    .user(user)
                    .expiresAt(Instant.now().plus(OTP_EXPIRY_MINUTES, ChronoUnit.MINUTES))
                    .build();
            resetTokenRepository.save(resetToken);

            emailService.sendOtpEmail(user.getEmail(), user.getName(), otp, OTP_EXPIRY_MINUTES);
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest req) {
        String normalizedEmail = normalizeEmail(req.getEmail());
        String normalizedOtp = req.getOtp() != null ? req.getOtp().trim() : "";

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or OTP"));

        PasswordResetToken resetToken = resetTokenRepository
                .findByTokenAndUser_IdAndUsedFalse(normalizedOtp, user.getId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid email or OTP"));

        if (resetToken.isExpired()) {
            throw new IllegalArgumentException("OTP has expired. Please request a new OTP.");
        }

        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        resetTokenRepository.save(resetToken);
    }

    @Transactional
    public void changePassword(ChangePasswordRequest req) {
        UserPrincipal principal = (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        if (!req.getNewPassword().equals(req.getConfirmPassword())) {
            throw new IllegalArgumentException("New password and confirmation do not match");
        }

        if (req.getCurrentPassword().equals(req.getNewPassword())) {
            throw new IllegalArgumentException("New password must be different from current password");
        }

        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        userRepository.save(user);
    }

    private String normalizeEmail(String email) {
        return email == null ? null : email.trim().toLowerCase();
    }

    private String generateSixDigitOtp() {
        int otp = ThreadLocalRandom.current().nextInt(100000, 1000000);
        return String.valueOf(otp);
    }

    private void enforceOtpRateLimit(String email) {
        Instant now = Instant.now();
        Instant previous = otpRateLimit.get(email);
        if (previous != null && previous.plusSeconds(OTP_RESEND_COOLDOWN_SECONDS).isAfter(now)) {
            throw new IllegalArgumentException("Please wait before requesting another OTP.");
        }
        otpRateLimit.put(email, now);
    }
}
