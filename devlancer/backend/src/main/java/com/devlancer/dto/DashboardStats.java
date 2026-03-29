package com.devlancer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStats {
    // Contributor stats
    private long totalTasksCompleted;
    private long verifiedTasksCompleted;
    private long activeTasks;
    private double successRate;
    private long totalApplications;
    private long pendingApplications;

    // Requester stats
    private long createdTasksCount;
    private long createdInternshipsCount;
    private long totalApplicantsReceived;
    private List<TaskSummary> createdItems;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TaskSummary {
        private Long id;
        private String title;
        private String type;
        private String status;
        private String createdAt;
        private int applicationCount;
        private String estimatedTime;
    }
}
