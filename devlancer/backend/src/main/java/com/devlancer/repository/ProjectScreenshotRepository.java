package com.devlancer.repository;

import com.devlancer.entity.ProjectScreenshot;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectScreenshotRepository extends JpaRepository<ProjectScreenshot, Long> {
    List<ProjectScreenshot> findBySubmissionId(Long submissionId);
}
