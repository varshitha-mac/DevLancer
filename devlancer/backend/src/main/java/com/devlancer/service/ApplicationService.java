package com.devlancer.service;

import com.devlancer.dto.ApplicationResponse;
import com.devlancer.dto.ApplicationStatusRequest;
import com.devlancer.dto.ApplyRequest;
import com.devlancer.entity.*;
import com.devlancer.repository.ApplicationRepository;
import com.devlancer.repository.TaskRepository;
import com.devlancer.repository.UserRepository;
import com.devlancer.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    private UserPrincipal currentUser() {
        return (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    @Transactional
    public ApplicationResponse apply(ApplyRequest req) {
        UserPrincipal principal = currentUser();
        if (!"CONTRIBUTOR".equals(principal.getRole())) {
            throw new IllegalArgumentException("Only contributors can apply to tasks or internships");
        }
        Task task = taskRepository.findById(req.getTaskId()).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (task.getStatus() != TaskStatus.AVAILABLE) {
            throw new IllegalArgumentException("Task is not open for applications");
        }
        User contributor = userRepository.findById(principal.getUserId()).orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (applicationRepository.existsByTaskIdAndContributorId(task.getId(), contributor.getId())) {
            throw new IllegalArgumentException("Already applied to this task");
        }
        Application app = Application.builder()
                .task(task)
                .contributor(contributor)
                .status(ApplicationStatus.PENDING)
                .coverMessage(req.getCoverMessage())
                .build();
        app = applicationRepository.save(app);
        notificationService.notifyNewApplication(task.getRequester(), task, app);
        return toResponse(app);
    }

    @Transactional
    public ApplicationResponse updateStatus(Long applicationId, ApplicationStatusRequest req) {
        Application app = applicationRepository.findById(applicationId).orElseThrow(() -> new IllegalArgumentException("Application not found"));
        UserPrincipal principal = currentUser();
        Task task = app.getTask();
        if (!task.getRequester().getId().equals(principal.getUserId())) {
            throw new IllegalArgumentException("Only the requester can update this application");
        }
        if (app.getStatus() != ApplicationStatus.PENDING) {
            throw new IllegalArgumentException("Application already processed");
        }
        app.setStatus(req.getStatus());
        app = applicationRepository.save(app);
        if (req.getStatus() == ApplicationStatus.ACCEPTED) {
            task.setContributor(app.getContributor());
            task.setStatus(TaskStatus.IN_PROGRESS);
            taskRepository.save(task);
            notificationService.notifyApplicationAccepted(app.getContributor(), task);
        } else {
            notificationService.notifyApplicationRejected(app.getContributor(), task);
        }
        return toResponse(app);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getByTaskId(Long taskId) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        UserPrincipal principal = currentUser();
        if (!task.getRequester().getId().equals(principal.getUserId())) {
            throw new IllegalArgumentException("Only requester can view applicants");
        }
        return applicationRepository.findByTaskId(taskId).stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplications() {
        ensureContributor();
        Long userId = currentUser().getUserId();
        return applicationRepository.findByContributorId(userId).stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplicationsFiltered(TaskType type, ApplicationStatus status) {
        ensureContributor();
        Long userId = currentUser().getUserId();
        return applicationRepository.findByContributorFiltered(userId, type, status)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public boolean hasApplied(Long taskId) {
        ensureContributor();
        Long userId = currentUser().getUserId();
        return applicationRepository.existsByTaskIdAndContributorId(taskId, userId);
    }

    private void ensureContributor() {
        String role = currentUser().getRole();
        if (!"CONTRIBUTOR".equals(role)) {
            throw new IllegalArgumentException("This endpoint is for contributor accounts only");
        }
    }

    private ApplicationResponse toResponse(Application a) {
        return ApplicationResponse.builder()
                .id(a.getId())
                .taskId(a.getTask().getId())
                .taskTitle(a.getTask().getTitle())
                .taskType(a.getTask().getType())
                .requesterName(a.getTask().getRequester().getName())
                .contributorId(a.getContributor().getId())
                .contributorName(a.getContributor().getName())
                .contributorEmail(a.getContributor().getEmail())
                .status(a.getStatus())
                .coverMessage(a.getCoverMessage())
                .appliedAt(a.getAppliedAt())
                .build();
    }
}
