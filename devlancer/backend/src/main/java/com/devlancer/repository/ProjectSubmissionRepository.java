package com.devlancer.repository;

import com.devlancer.entity.ProjectSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProjectSubmissionRepository extends JpaRepository<ProjectSubmission, Long> {
    Optional<ProjectSubmission> findByTaskId(Long taskId);
}
