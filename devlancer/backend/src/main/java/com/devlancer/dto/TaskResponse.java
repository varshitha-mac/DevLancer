package com.devlancer.dto;

import com.devlancer.entity.TaskStatus;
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
public class TaskResponse {
    private Long id;
    private String title;
    private String description;
    private TaskType type;
    private TaskStatus status;
    private Long requesterId;
    private String requesterName;
    private Long contributorId;
    private String contributorName;
    private String skillsRequired;
    private String estimatedTime;
    private Instant createdAt;
    private Instant updatedAt;
    private Integer applicationCount;
}
