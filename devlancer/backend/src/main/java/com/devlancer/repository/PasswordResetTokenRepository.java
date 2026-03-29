package com.devlancer.repository;

import com.devlancer.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    Optional<PasswordResetToken> findByTokenAndUsedFalse(String token);
    Optional<PasswordResetToken> findByTokenAndUser_IdAndUsedFalse(String token, Long userId);
    void deleteByUser_Id(Long userId);
}
