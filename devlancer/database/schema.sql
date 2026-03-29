-- DevLancer Database Schema
-- Run this after creating database: CREATE DATABASE devlancer;

USE devlancer;

-- Users: admins, requesters, contributors
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
);

-- Tasks / internships
CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'AVAILABLE',
    requester_id BIGINT NOT NULL,
    contributor_id BIGINT NULL,
    skills_required VARCHAR(500),
    estimated_time VARCHAR(120) NOT NULL DEFAULT '1 week',
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NULL,
    CONSTRAINT fk_task_requester FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_task_contributor FOREIGN KEY (contributor_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Applications
CREATE TABLE IF NOT EXISTS applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    contributor_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    cover_message TEXT,
    applied_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_app_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_app_contributor FOREIGN KEY (contributor_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_task_contributor (task_id, contributor_id)
);

-- Task status history (audit)
CREATE TABLE IF NOT EXISTS task_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    from_status VARCHAR(50),
    to_status VARCHAR(50) NOT NULL,
    changed_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    changed_by_id BIGINT,
    CONSTRAINT fk_th_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_th_user FOREIGN KEY (changed_by_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    message TEXT NOT NULL,
    `read` BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    related_task_id BIGINT,
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_notif_task FOREIGN KEY (related_task_id) REFERENCES tasks(id) ON DELETE SET NULL
);

-- Password reset tokens
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(6) NOT NULL,
    user_id BIGINT NOT NULL,
    expires_at TIMESTAMP(6) NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_prt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Project submissions by contributors
CREATE TABLE IF NOT EXISTS project_submissions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL UNIQUE,
    contributor_id BIGINT NOT NULL,
    notes TEXT,
    submitted_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_submission_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_submission_contributor FOREIGN KEY (contributor_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS project_screenshots (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    submission_id BIGINT NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    size_bytes BIGINT NOT NULL,
    CONSTRAINT fk_screenshot_submission FOREIGN KEY (submission_id) REFERENCES project_submissions(id) ON DELETE CASCADE
);

-- Certificates and badges issued after verification
CREATE TABLE IF NOT EXISTS certificate_badges (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL UNIQUE,
    contributor_id BIGINT NOT NULL,
    requester_id BIGINT NOT NULL,
    badge_title VARCHAR(120) NOT NULL,
    certificate_message TEXT NOT NULL,
    kudos_message TEXT NOT NULL,
    issued_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_certificate_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_certificate_contributor FOREIGN KEY (contributor_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_certificate_requester FOREIGN KEY (requester_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for common queries
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_type ON tasks(type);
CREATE INDEX idx_tasks_requester ON tasks(requester_id);
CREATE INDEX idx_tasks_contributor ON tasks(contributor_id);
CREATE INDEX idx_applications_task ON applications(task_id);
CREATE INDEX idx_applications_contributor ON applications(contributor_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_prt_token ON password_reset_tokens(token);
CREATE INDEX idx_prt_token_user ON password_reset_tokens(token, user_id);
CREATE INDEX idx_prt_user ON password_reset_tokens(user_id);
CREATE INDEX idx_submission_task ON project_submissions(task_id);
CREATE INDEX idx_screenshot_submission ON project_screenshots(submission_id);
CREATE INDEX idx_certificate_contributor ON certificate_badges(contributor_id);
CREATE INDEX idx_certificate_requester ON certificate_badges(requester_id);
