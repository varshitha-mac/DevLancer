package com.devlancer.controller;

import com.devlancer.dto.ApplicationResponse;
import com.devlancer.dto.ApplicationStatusRequest;
import com.devlancer.dto.ApplyRequest;
import com.devlancer.entity.ApplicationStatus;
import com.devlancer.entity.TaskType;
import com.devlancer.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping("/apply")
    public ResponseEntity<ApplicationResponse> apply(@Valid @RequestBody ApplyRequest request) {
        return ResponseEntity.ok(applicationService.apply(request));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApplicationResponse> updateStatus(@PathVariable Long id, @Valid @RequestBody ApplicationStatusRequest request) {
        return ResponseEntity.ok(applicationService.updateStatus(id, request));
    }

    @GetMapping("/task/{taskId}")
    public ResponseEntity<List<ApplicationResponse>> getByTask(@PathVariable Long taskId) {
        return ResponseEntity.ok(applicationService.getByTaskId(taskId));
    }

    @GetMapping("/my")
    public ResponseEntity<List<ApplicationResponse>> myApplications(
            @RequestParam(required = false) TaskType type,
            @RequestParam(required = false) ApplicationStatus status) {
        if (type != null || status != null) {
            return ResponseEntity.ok(applicationService.getMyApplicationsFiltered(type, status));
        }
        return ResponseEntity.ok(applicationService.getMyApplications());
    }

    @GetMapping("/has-applied/{taskId}")
    public ResponseEntity<Boolean> hasApplied(@PathVariable Long taskId) {
        return ResponseEntity.ok(applicationService.hasApplied(taskId));
    }
}
