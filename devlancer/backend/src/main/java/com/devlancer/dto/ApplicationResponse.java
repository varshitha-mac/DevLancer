package com.devlancer.dto;

import com.devlancer.entity.ApplicationStatus;
import com.devlancer.entity.TaskType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationResponse {
    private Long id;
    private Long taskId;
    private String taskTitle;
    private TaskType taskType;
    private String requesterName;
    private Long contributorId;
    private String contributorName;
    private String contributorEmail;
    private ApplicationStatus status;
    private String coverMessage;
    private Instant appliedAt;
}
