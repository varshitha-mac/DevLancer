package com.devlancer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CertificateBadgeResponse {
    private Long id;
    private String certificateCode;
    private Long taskId;
    private String taskTitle;
    private String recipientName;
    private String contributorName;
    private String requesterName;
    private String badgeTitle;
    private String certificateMessage;
    private String kudosMessage;
    private Instant issuedAt;
}
