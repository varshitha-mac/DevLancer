package com.devlancer.service;

import com.devlancer.dto.CertificateBadgeResponse;
import com.devlancer.entity.CertificateBadge;
import com.devlancer.entity.Task;
import com.devlancer.repository.CertificateBadgeRepository;
import com.devlancer.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CertificateBadgeService {
    private final CertificateBadgeRepository certificateBadgeRepository;
    private final NotificationService notificationService;

    private UserPrincipal currentUser() {
        return (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    @Transactional
    public CertificateBadgeResponse issueForVerifiedTask(Task task) {
        if (task.getContributor() == null || task.getRequester() == null) return null;
        var existing = certificateBadgeRepository.findByTaskId(task.getId());
        if (existing.isPresent()) {
            return toResponse(existing.get());
        }

        String kudos = "Kudos, %s! Your delivery for \"%s\" has been verified.".formatted(
                task.getContributor().getName(),
                task.getTitle()
        );
        String certificateMessage = "Congratulations %s! This certificate recognizes your verified contribution to \"%s\".".formatted(
                task.getContributor().getName(),
                task.getTitle()
        );

        CertificateBadge badge = CertificateBadge.builder()
                .task(task)
                .contributor(task.getContributor())
                .requester(task.getRequester())
                .certificateCode(generateCertificateCode())
                .badgeTitle("Verified Contributor")
                .certificateMessage(certificateMessage)
                .kudosMessage(kudos)
                .build();
        CertificateBadge saved = certificateBadgeRepository.save(badge);
        notificationService.notifyContributorKudos(task.getContributor(), task, kudos);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<CertificateBadgeResponse> getMyCertificates() {
        UserPrincipal principal = currentUser();
        List<CertificateBadge> items;
        if ("CONTRIBUTOR".equals(principal.getRole())) {
            items = certificateBadgeRepository.findByContributorIdOrderByIssuedAtDesc(principal.getUserId());
        } else if ("REQUESTER".equals(principal.getRole()) || "ADMIN".equals(principal.getRole())) {
            items = certificateBadgeRepository.findByRequesterIdOrderByIssuedAtDesc(principal.getUserId());
        } else {
            items = List.of();
        }
        return items.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public CertificateBadgeResponse getByTaskId(Long taskId) {
        UserPrincipal principal = currentUser();
        CertificateBadge badge = certificateBadgeRepository.findByTaskId(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Certificate not found for this task"));

        boolean isAdmin = "ADMIN".equals(principal.getRole());
        boolean isContributor = badge.getContributor().getId().equals(principal.getUserId());
        boolean isRequester = badge.getRequester().getId().equals(principal.getUserId());
        if (!isAdmin && !isContributor && !isRequester) {
            throw new IllegalArgumentException("You are not allowed to access this certificate");
        }
        return toResponse(badge);
    }

    private CertificateBadgeResponse toResponse(CertificateBadge badge) {
        return CertificateBadgeResponse.builder()
                .id(badge.getId())
                .certificateCode(badge.getCertificateCode())
                .taskId(badge.getTask().getId())
                .taskTitle(badge.getTask().getTitle())
                .recipientName(badge.getContributor().getName())
                .contributorName(badge.getContributor().getName())
                .requesterName(badge.getRequester().getName())
                .badgeTitle(badge.getBadgeTitle())
                .certificateMessage(badge.getCertificateMessage())
                .kudosMessage(badge.getKudosMessage())
                .issuedAt(badge.getIssuedAt())
                .build();
    }

    private String generateCertificateCode() {
        String date = DateTimeFormatter.ofPattern("yyyyMMdd", Locale.ENGLISH)
                .withZone(ZoneOffset.UTC)
                .format(java.time.Instant.now());
        String suffix = UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ENGLISH);
        return "DVL-" + date + "-" + suffix;
    }
}
