package com.devlancer.controller;

import com.devlancer.dto.ProjectSubmissionResponse;
import com.devlancer.service.ProjectSubmissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class ProjectSubmissionController {
    private final ProjectSubmissionService projectSubmissionService;

    @PostMapping(value = "/{taskId}/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ProjectSubmissionResponse> submit(
            @PathVariable Long taskId,
            @RequestPart(value = "notes", required = false) String notes,
            @RequestPart("screenshots") List<MultipartFile> screenshots
    ) {
        return ResponseEntity.ok(projectSubmissionService.submit(taskId, notes, screenshots));
    }

    @GetMapping("/{taskId}/submission")
    public ResponseEntity<ProjectSubmissionResponse> getSubmission(@PathVariable Long taskId) {
        return ResponseEntity.ok(projectSubmissionService.getByTask(taskId));
    }
}
