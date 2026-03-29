package com.devlancer.controller;

import com.devlancer.dto.CertificateBadgeResponse;
import com.devlancer.service.CertificateBadgeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/certificates")
@RequiredArgsConstructor
public class CertificateBadgeController {
    private final CertificateBadgeService certificateBadgeService;

    @GetMapping("/my")
    public ResponseEntity<List<CertificateBadgeResponse>> myCertificates() {
        return ResponseEntity.ok(certificateBadgeService.getMyCertificates());
    }

    @GetMapping("/task/{taskId}")
    public ResponseEntity<CertificateBadgeResponse> certificateByTask(@PathVariable Long taskId) {
        return ResponseEntity.ok(certificateBadgeService.getByTaskId(taskId));
    }
}
