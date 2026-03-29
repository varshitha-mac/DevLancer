package com.devlancer.service;

import com.devlancer.dto.DashboardStats;
import com.devlancer.entity.Task;
import com.devlancer.entity.TaskStatus;
import com.devlancer.entity.TaskType;
import com.devlancer.repository.ApplicationRepository;
import com.devlancer.repository.TaskRepository;
import com.devlancer.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

import static com.devlancer.entity.ApplicationStatus.PENDING;
import static com.devlancer.entity.TaskStatus.*;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TaskRepository taskRepository;
    private final ApplicationRepository applicationRepository;

    private UserPrincipal currentUser() {
        return (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    @Transactional(readOnly = true)
    public DashboardStats getStats() {
        UserPrincipal principal = currentUser();
        Long userId = principal.getUserId();
        String role = principal.getRole();

        DashboardStats.DashboardStatsBuilder builder = DashboardStats.builder();

        if ("REQUESTER".equals(role) || "ADMIN".equals(role)) {
            buildRequesterStats(builder, userId);
        }

        if ("CONTRIBUTOR".equals(role)) {
            buildContributorStats(builder, userId);
        }

        if ("ADMIN".equals(role)) {
            buildContributorStats(builder, userId);
        }

        return builder.build();
    }

    private void buildContributorStats(DashboardStats.DashboardStatsBuilder builder, Long userId) {
        List<Task> contributed = taskRepository.findByContributorId(userId);

        long totalCompleted = contributed.stream()
                .filter(t -> t.getStatus() == COMPLETED || t.getStatus() == VERIFIED)
                .count();
        long verifiedCompleted = contributed.stream()
                .filter(t -> t.getStatus() == VERIFIED)
                .count();
        long activeTasks = contributed.stream()
                .filter(t -> t.getStatus() == IN_PROGRESS || t.getStatus() == SUBMITTED)
                .count();
        long totalAssigned = contributed.size();
        double successRate = totalAssigned > 0 ? (totalCompleted * 100.0 / totalAssigned) : 0;

        long totalApplications = applicationRepository.findByContributorId(userId).size();
        long pendingApplications = applicationRepository.countByContributorIdAndStatus(userId, PENDING);

        builder
                .totalTasksCompleted(totalCompleted)
                .verifiedTasksCompleted(verifiedCompleted)
                .activeTasks(activeTasks)
                .successRate(Math.round(successRate * 100.0) / 100.0)
                .totalApplications(totalApplications)
                .pendingApplications(pendingApplications);
    }

    private void buildRequesterStats(DashboardStats.DashboardStatsBuilder builder, Long userId) {
        List<Task> created = taskRepository.findByRequesterId(userId);

        long createdTasks = created.stream().filter(t -> t.getType() == TaskType.TASK).count();
        long createdInternships = created.stream().filter(t -> t.getType() == TaskType.INTERNSHIP).count();
        long totalApplicants = created.stream()
                .mapToLong(t -> applicationRepository.countByTaskId(t.getId()))
                .sum();

        List<DashboardStats.TaskSummary> items = created.stream()
                .map(t -> DashboardStats.TaskSummary.builder()
                        .id(t.getId())
                        .title(t.getTitle())
                        .type(t.getType().name())
                        .status(t.getStatus().name())
                        .createdAt(t.getCreatedAt() != null ? t.getCreatedAt().toString() : null)
                        .applicationCount((int) applicationRepository.countByTaskId(t.getId()))
                        .estimatedTime(t.getEstimatedTime())
                        .build())
                .collect(Collectors.toList());

        builder
                .createdTasksCount(createdTasks)
                .createdInternshipsCount(createdInternships)
                .totalApplicantsReceived(totalApplicants)
                .createdItems(items);
    }
}
