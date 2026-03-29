package com.devlancer.entity;

/**
 * Task lifecycle state machine.
 * Valid transitions: AVAILABLE -> IN_PROGRESS -> SUBMITTED -> COMPLETED -> VERIFIED
 */
public enum TaskStatus {
    AVAILABLE,      // Open for applications
    IN_PROGRESS,    // Contributor working on it
    SUBMITTED,      // Work submitted for review
    COMPLETED,      // Requester marked complete
    VERIFIED        // Admin/system verified (portfolio-ready)
}
