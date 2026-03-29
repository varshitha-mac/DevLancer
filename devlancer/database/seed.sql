-- DevLancer Seed Data (run after schema.sql)
-- Password for all demo users: password123

USE devlancer;

-- Clear existing data (optional, for clean reseed)
-- SET FOREIGN_KEY_CHECKS = 0;
-- TRUNCATE notifications;
-- TRUNCATE task_history;
-- TRUNCATE applications;
-- TRUNCATE tasks;
-- TRUNCATE users;
-- SET FOREIGN_KEY_CHECKS = 1;

-- Admin (1)
INSERT INTO users (email, password_hash, name, role) VALUES
('admin@devlancer.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Admin User', 'ADMIN');

-- Requesters (2, 3, 4)
INSERT INTO users (email, password_hash, name, role) VALUES
('alice@company.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Alice Requester', 'REQUESTER'),
('bob@startup.io', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Bob Manager', 'REQUESTER'),
('carol@tech.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Carol Lead', 'REQUESTER');

-- Contributors (5, 6, 7, 8, 9)
INSERT INTO users (email, password_hash, name, role) VALUES
('dave@student.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Dave Student', 'CONTRIBUTOR'),
('eve@dev.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Eve Developer', 'CONTRIBUTOR'),
('frank@coder.io', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Frank Coder', 'CONTRIBUTOR'),
('grace@learner.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Grace Learner', 'CONTRIBUTOR'),
('henry@dev.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Henry Dev', 'CONTRIBUTOR');

-- Tasks (requester_id: 2=Alice, 3=Bob, 4=Carol)
INSERT INTO tasks (title, description, type, status, requester_id, skills_required, estimated_time, created_at, updated_at) VALUES
('Build REST API for inventory', 'Design and implement a REST API for inventory management with CRUD operations.', 'TASK', 'AVAILABLE', 2, 'Java, Spring Boot, REST', '2 weeks', NOW(), NOW()),
('Frontend dashboard with React', 'Create a responsive dashboard with charts and data tables.', 'TASK', 'AVAILABLE', 2, 'React, TailwindCSS, Recharts', '10 days', NOW(), NOW()),
('Backend micro-internship', '3-week internship: assist in backend services and database design.', 'INTERNSHIP', 'AVAILABLE', 3, 'Java, SQL, Git', '3 weeks', NOW(), NOW()),
('Fix authentication bugs', 'Debug and fix JWT refresh and session handling in existing app.', 'TASK', 'AVAILABLE', 3, 'Spring Security, JWT', '5 days', NOW(), NOW()),
('Mobile app UI components', 'Implement reusable UI component library for React Native.', 'TASK', 'AVAILABLE', 4, 'React Native, TypeScript', '2 weeks', NOW(), NOW()),
('Data pipeline ETL task', 'Build a small ETL pipeline to sync data from API to warehouse.', 'TASK', 'AVAILABLE', 2, 'Python, SQL, APIs', '1 week', NOW(), NOW()),
('Documentation writer internship', '2-week internship: write technical docs and runbooks.', 'INTERNSHIP', 'AVAILABLE', 4, 'Technical writing, Markdown', '2 weeks', NOW(), NOW()),
('Unit tests for payment module', 'Add unit and integration tests for payment processing.', 'TASK', 'AVAILABLE', 3, 'JUnit, Mockito, Java', '4 days', NOW(), NOW()),
('CI/CD pipeline setup', 'Set up GitHub Actions for build, test and deploy.', 'TASK', 'AVAILABLE', 2, 'GitHub Actions, Docker', '1 week', NOW(), NOW()),
('Database schema review', 'Review and suggest indexes and normalization for existing schema.', 'TASK', 'AVAILABLE', 4, 'MySQL, SQL, Performance', '6 days', NOW(), NOW());

-- Applications (contributors 5-9 applying to tasks 1-10)
INSERT INTO applications (task_id, contributor_id, status, cover_message, applied_at) VALUES
(1, 5, 'PENDING', 'I have experience with Spring Boot and would love to work on this.', NOW()),
(1, 6, 'PENDING', 'Completed similar APIs in my coursework.', NOW()),
(2, 5, 'PENDING', 'I know React and Recharts well.', NOW()),
(2, 7, 'ACCEPTED', 'Ready to start immediately.', NOW()),
(3, 5, 'PENDING', 'Looking for my first internship.', NOW()),
(3, 8, 'PENDING', 'Available for 3 weeks full-time.', NOW()),
(4, 6, 'PENDING', 'I have debugged auth issues before.', NOW()),
(5, 7, 'PENDING', 'React Native experience from personal projects.', NOW()),
(6, 8, 'PENDING', 'Python and ETL experience.', NOW()),
(7, 9, 'PENDING', 'I enjoy writing clear documentation.', NOW()),
(8, 6, 'PENDING', 'Strong in JUnit and testing.', NOW()),
(9, 7, 'PENDING', 'Familiar with GitHub Actions.', NOW()),
(10, 9, 'PENDING', 'Database design and tuning experience.', NOW());

-- Assign task 2 to contributor 7 (Eve) - accepted application
UPDATE tasks SET contributor_id = 7, status = 'IN_PROGRESS', updated_at = NOW() WHERE id = 2;

-- A few notifications
INSERT INTO notifications (user_id, message, `read`, created_at, related_task_id) VALUES
(2, 'New application from Dave Student for "Build REST API for inventory"', FALSE, NOW(), 1),
(2, 'New application from Eve Developer for "Frontend dashboard with React"', FALSE, NOW(), 2),
(7, 'Your application for "Frontend dashboard with React" was accepted. You can start working on it.', FALSE, NOW(), 2);
