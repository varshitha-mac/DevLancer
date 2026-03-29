package com.devlancer.service;

import com.devlancer.dto.TaskRequest;
import com.devlancer.dto.TaskResponse;
import com.devlancer.dto.TaskStatusRequest;
import com.devlancer.dto.TaskUpdateRequest;
import com.devlancer.entity.*;
import com.devlancer.repository.TaskHistoryRepository;
import com.devlancer.repository.ProjectSubmissionRepository;
import com.devlancer.repository.TaskRepository;
import com.devlancer.repository.UserRepository;
import com.devlancer.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * CRUD and status workflow for tasks/internships.
 */
@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TaskHistoryRepository taskHistoryRepository;
    private final com.devlancer.repository.ApplicationRepository applicationRepository;
    private final TaskStatusValidator statusValidator;
    private final NotificationService notificationService;
    private final CertificateBadgeService certificateBadgeService;
    private final ProjectSubmissionRepository projectSubmissionRepository;

    private UserPrincipal currentUser() {
        return (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    @Transactional(readOnly = true)
    public Page<TaskResponse> list(String search, TaskType type, TaskStatus status, Pageable pageable) {
        Page<Task> page = taskRepository.search(
                search != null ? search : "",
                type,
                status,
                pageable
        );
        return page.map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public TaskResponse getById(Long id) {
        Task task = taskRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        return toResponse(task);
    }

    @Transactional
    public TaskResponse create(TaskRequest req) {
        UserPrincipal principal = currentUser();
        if (!"REQUESTER".equals(principal.getRole()) && !"ADMIN".equals(principal.getRole())) {
            throw new IllegalArgumentException("Only requesters or admins can create tasks");
        }
        User requester = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        Task task = Task.builder()
                .title(req.getTitle().trim())
                .description(req.getDescription() != null ? req.getDescription().trim() : null)
                .type(req.getType())
                .status(TaskStatus.AVAILABLE)
                .requester(requester)
                .skillsRequired(req.getSkillsRequired() != null ? req.getSkillsRequired().trim() : null)
                .estimatedTime(req.getEstimatedTime().trim())
                .build();
        task = taskRepository.save(task);
        recordHistory(task, null, TaskStatus.AVAILABLE, requester);
        return toResponse(task);
    }

    @Transactional
    public TaskResponse update(Long id, TaskUpdateRequest req) {
        Task task = taskRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        UserPrincipal principal = currentUser();

        boolean isOwner = task.getRequester().getId().equals(principal.getUserId());
        boolean isAdmin = "ADMIN".equals(principal.getRole());
        if (!isOwner && !isAdmin) {
            throw new IllegalArgumentException("Only the requester can edit this task");
        }
        if (task.getStatus() != TaskStatus.AVAILABLE) {
            throw new IllegalArgumentException("Only available tasks can be edited");
        }

        task.setTitle(req.getTitle().trim());
        task.setDescription(req.getDescription() != null ? req.getDescription().trim() : null);
        task.setType(req.getType());
        task.setSkillsRequired(req.getSkillsRequired() != null ? req.getSkillsRequired().trim() : null);
        task.setEstimatedTime(req.getEstimatedTime().trim());
        return toResponse(taskRepository.save(task));
    }

    @Transactional
    public TaskResponse updateStatus(Long taskId, TaskStatusRequest req) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        UserPrincipal principal = currentUser();
        User changedBy = userRepository.findById(principal.getUserId()).orElseThrow();
        TaskStatus from = task.getStatus();
        TaskStatus to = req.getStatus();
        enforceStatusPermission(task, from, to, principal);
        if (!statusValidator.isValidTransition(from, to)) {
            throw new IllegalArgumentException("Invalid status transition from " + from + " to " + to);
        }
        task.setStatus(to);
        task = taskRepository.save(task);
        recordHistory(task, from, to, changedBy);
        notificationService.notifyTaskStatusChange(task, from, to);
        if (to == TaskStatus.COMPLETED || to == TaskStatus.VERIFIED) {
            certificateBadgeService.issueForVerifiedTask(task);
        }
        return toResponse(task);
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getMyTasks() {
        Long userId = currentUser().getUserId();
        List<Task> asRequester = taskRepository.findByRequesterId(userId);
        List<Task> asContributor = taskRepository.findByContributorId(userId);
        return List.of(asRequester, asContributor).stream()
                .flatMap(List::stream)
                .distinct()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> getPortfolio(Long userId) {
        UserPrincipal principal = currentUser();
        boolean isAdmin = "ADMIN".equals(principal.getRole());
        if (!isAdmin && !"CONTRIBUTOR".equals(principal.getRole())) {
            throw new IllegalArgumentException("Only contributors can access portfolio");
        }
        if (!isAdmin && !principal.getUserId().equals(userId)) {
            throw new IllegalArgumentException("You can only view your own portfolio");
        }

        List<Task> tasks = taskRepository.findByContributorId(userId);
        return tasks.stream()
                .filter(t -> t.getStatus() == TaskStatus.COMPLETED || t.getStatus() == TaskStatus.VERIFIED)
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private void recordHistory(Task task, TaskStatus from, TaskStatus to, User changedBy) {
        TaskHistory h = TaskHistory.builder()
                .task(task)
                .fromStatus(from)
                .toStatus(to)
                .changedBy(changedBy)
                .build();
        taskHistoryRepository.save(h);
    }

    private TaskResponse toResponse(Task t) {
        int appCount = (int) applicationRepository.countByTaskId(t.getId());
        return TaskResponse.builder()
                .id(t.getId())
                .title(t.getTitle())
                .description(t.getDescription())
                .type(t.getType())
                .status(t.getStatus())
                .requesterId(t.getRequester().getId())
                .requesterName(t.getRequester().getName())
                .contributorId(t.getContributor() != null ? t.getContributor().getId() : null)
                .contributorName(t.getContributor() != null ? t.getContributor().getName() : null)
                .skillsRequired(t.getSkillsRequired())
                .estimatedTime(t.getEstimatedTime())
                .createdAt(t.getCreatedAt())
                .updatedAt(t.getUpdatedAt())
                .applicationCount(appCount)
                .build();
    }

    private void enforceStatusPermission(Task task, TaskStatus from, TaskStatus to, UserPrincipal principal) {
        boolean isAdmin = "ADMIN".equals(principal.getRole());
        boolean isRequester = task.getRequester().getId().equals(principal.getUserId());
        boolean isContributor = task.getContributor() != null && task.getContributor().getId().equals(principal.getUserId());

        if (to == TaskStatus.SUBMITTED && !isContributor && !isAdmin) {
            throw new IllegalArgumentException("Only assigned contributor can submit work");
        }
        if ((to == TaskStatus.COMPLETED || to == TaskStatus.VERIFIED) && !isRequester && !isAdmin) {
            throw new IllegalArgumentException("Only requester can verify completion");
        }
        if ((to == TaskStatus.COMPLETED || to == TaskStatus.VERIFIED)
                && projectSubmissionRepository.findByTaskId(task.getId()).isEmpty()) {
            throw new IllegalArgumentException("Contributor must submit project screenshots before verification");
        }
        if ((to == TaskStatus.IN_PROGRESS || to == TaskStatus.AVAILABLE) && !isRequester && !isAdmin) {
            throw new IllegalArgumentException("Only requester can move this status");
        }
        if (from == TaskStatus.VERIFIED) {
            throw new IllegalArgumentException("Verified tasks are locked");
        }
    }
}
