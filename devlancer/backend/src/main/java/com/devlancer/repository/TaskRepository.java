package com.devlancer.repository;

import com.devlancer.entity.TaskStatus;
import com.devlancer.entity.TaskType;
import com.devlancer.entity.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    Page<Task> findByStatus(TaskStatus status, Pageable pageable);
    Page<Task> findByType(TaskType type, Pageable pageable);
    Page<Task> findByRequesterId(Long requesterId, Pageable pageable);
    List<Task> findByContributorId(Long contributorId);
    List<Task> findByRequesterId(Long requesterId);

    @Query("SELECT t FROM Task t WHERE (:type IS NULL OR t.type = :type) AND (:status IS NULL OR t.status = :status) AND (LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Task> search(String search, TaskType type, TaskStatus status, Pageable pageable);
}
