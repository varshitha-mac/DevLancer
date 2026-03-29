package com.devlancer.repository;

import com.devlancer.entity.CertificateBadge;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CertificateBadgeRepository extends JpaRepository<CertificateBadge, Long> {
    Optional<CertificateBadge> findByTaskId(Long taskId);
    List<CertificateBadge> findByContributorIdOrderByIssuedAtDesc(Long contributorId);
    List<CertificateBadge> findByRequesterIdOrderByIssuedAtDesc(Long requesterId);
}
