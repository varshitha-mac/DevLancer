package com.devlancer.repository;

import com.devlancer.entity.Application;
import com.devlancer.entity.ApplicationStatus;
import com.devlancer.entity.TaskType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    List<Application> findByTaskId(Long taskId);
    List<Application> findByContributorId(Long contributorId);
    Optional<Application> findByTaskIdAndContributorId(Long taskId, Long contributorId);
    boolean existsByTaskIdAndContributorId(Long taskId, Long contributorId);
    long countByContributorIdAndStatus(Long contributorId, ApplicationStatus status);
    long countByTaskId(Long taskId);

    @Query("SELECT a FROM Application a WHERE a.contributor.id = :contributorId AND (:type IS NULL OR a.task.type = :type) AND (:status IS NULL OR a.status = :status)")
    List<Application> findByContributorFiltered(Long contributorId, TaskType type, ApplicationStatus status);
}
