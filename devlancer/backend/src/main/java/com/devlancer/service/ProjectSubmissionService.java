package com.devlancer.service;

import com.devlancer.dto.ProjectScreenshotResponse;
import com.devlancer.dto.ProjectSubmissionResponse;
import com.devlancer.entity.*;
import com.devlancer.repository.ProjectSubmissionRepository;
import com.devlancer.repository.TaskHistoryRepository;
import com.devlancer.repository.TaskRepository;
import com.devlancer.repository.UserRepository;
import com.devlancer.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProjectSubmissionService {
    private static final long MAX_SIZE_BYTES = 5L * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png");

    @Value("${app.upload-dir:uploads}")
    private String uploadDir;

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final ProjectSubmissionRepository projectSubmissionRepository;
    private final TaskHistoryRepository taskHistoryRepository;
    private final NotificationService notificationService;

    private UserPrincipal currentUser() {
        return (UserPrincipal) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    @Transactional
    public ProjectSubmissionResponse submit(Long taskId, String notes, List<MultipartFile> files) {
        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("Please upload at least one project screenshot.");
        }

        UserPrincipal principal = currentUser();
        if (!"CONTRIBUTOR".equals(principal.getRole())) {
            throw new IllegalArgumentException("Only contributors can submit project work.");
        }

        Task task = taskRepository.findById(taskId).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        if (task.getContributor() == null || !task.getContributor().getId().equals(principal.getUserId())) {
            throw new IllegalArgumentException("You are not assigned to this task.");
        }
        if (task.getStatus() != TaskStatus.IN_PROGRESS && task.getStatus() != TaskStatus.SUBMITTED) {
            throw new IllegalArgumentException("Task is not in a submittable state.");
        }

        User contributor = userRepository.findById(principal.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        ProjectSubmission submission = projectSubmissionRepository.findByTaskId(taskId)
                .orElse(ProjectSubmission.builder().task(task).contributor(contributor).build());
        submission.setNotes(notes != null ? notes.trim() : null);
        submission.setSubmittedAt(Instant.now());
        submission.getScreenshots().clear();

        List<ProjectScreenshot> screenshots = new ArrayList<>();
        for (MultipartFile file : files) {
            validateScreenshot(file);
            String stored = storeFile(taskId, file);
            screenshots.add(ProjectScreenshot.builder()
                    .submission(submission)
                    .filePath(stored)
                    .originalName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "screenshot")
                    .contentType(file.getContentType())
                    .sizeBytes(file.getSize())
                    .build());
        }
        submission.getScreenshots().addAll(screenshots);
        ProjectSubmission saved = projectSubmissionRepository.save(submission);

        TaskStatus previous = task.getStatus();
        task.setStatus(TaskStatus.SUBMITTED);
        taskRepository.save(task);

        TaskHistory history = TaskHistory.builder()
                .task(task)
                .fromStatus(previous)
                .toStatus(TaskStatus.SUBMITTED)
                .changedBy(contributor)
                .build();
        taskHistoryRepository.save(history);

        notificationService.notifyTaskStatusChange(task, previous, TaskStatus.SUBMITTED);
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public ProjectSubmissionResponse getByTask(Long taskId) {
        Task task = taskRepository.findById(taskId).orElseThrow(() -> new IllegalArgumentException("Task not found"));
        UserPrincipal principal = currentUser();
        boolean isAdmin = "ADMIN".equals(principal.getRole());
        boolean isRequester = task.getRequester().getId().equals(principal.getUserId());
        boolean isContributor = task.getContributor() != null && task.getContributor().getId().equals(principal.getUserId());
        if (!isAdmin && !isRequester && !isContributor) {
            throw new IllegalArgumentException("You do not have access to this submission.");
        }
        ProjectSubmission submission = projectSubmissionRepository.findByTaskId(taskId)
                .orElseThrow(() -> new IllegalArgumentException("No project submission found yet."));
        return toResponse(submission);
    }

    private void validateScreenshot(MultipartFile file) {
        if (file.isEmpty()) throw new IllegalArgumentException("Screenshot file cannot be empty.");
        if (file.getSize() >= MAX_SIZE_BYTES) throw new IllegalArgumentException("Each screenshot must be smaller than 5 MB.");
        String type = file.getContentType();
        if (type == null || !ALLOWED_TYPES.contains(type)) {
            throw new IllegalArgumentException("Only JPG/JPEG/PNG screenshot files are allowed.");
        }
    }

    private String storeFile(Long taskId, MultipartFile file) {
        String original = file.getOriginalFilename() == null ? "upload.jpg" : file.getOriginalFilename();
        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.')).toLowerCase() : ".jpg";
        String filename = "task-" + taskId + "-" + UUID.randomUUID() + ext;
        Path root = Paths.get(uploadDir, "submissions");
        Path target = root.resolve(filename);
        try {
            Files.createDirectories(root);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException e) {
            throw new IllegalArgumentException("Failed to store screenshot upload.");
        }
        return "/uploads/submissions/" + filename;
    }

    private ProjectSubmissionResponse toResponse(ProjectSubmission s) {
        return ProjectSubmissionResponse.builder()
                .id(s.getId())
                .taskId(s.getTask().getId())
                .contributorId(s.getContributor().getId())
                .contributorName(s.getContributor().getName())
                .notes(s.getNotes())
                .submittedAt(s.getSubmittedAt())
                .screenshots(s.getScreenshots().stream().map(ss -> ProjectScreenshotResponse.builder()
                        .id(ss.getId())
                        .filePath(ss.getFilePath())
                        .originalName(ss.getOriginalName())
                        .contentType(ss.getContentType())
                        .sizeBytes(ss.getSizeBytes())
                        .build()).toList())
                .build();
    }
}
