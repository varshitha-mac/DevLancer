package com.devlancer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectSubmissionResponse {
    private Long id;
    private Long taskId;
    private Long contributorId;
    private String contributorName;
    private String notes;
    private Instant submittedAt;
    private List<ProjectScreenshotResponse> screenshots;
}
