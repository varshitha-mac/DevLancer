package com.devlancer.service;

import com.devlancer.entity.TaskStatus;
import org.springframework.stereotype.Component;

/**
 * Validates task status transitions per state machine:
 * AVAILABLE -> IN_PROGRESS -> SUBMITTED -> COMPLETED -> VERIFIED
 */
@Component
public class TaskStatusValidator {

    public boolean isValidTransition(TaskStatus from, TaskStatus to) {
        if (from == null) return to == TaskStatus.AVAILABLE;
        return switch (from) {
            case AVAILABLE -> to == TaskStatus.IN_PROGRESS;
            case IN_PROGRESS -> to == TaskStatus.SUBMITTED;
            case SUBMITTED -> to == TaskStatus.COMPLETED || to == TaskStatus.AVAILABLE; // Reopen
            case COMPLETED -> to == TaskStatus.VERIFIED;
            case VERIFIED -> false; // Terminal
        };
    }
}
