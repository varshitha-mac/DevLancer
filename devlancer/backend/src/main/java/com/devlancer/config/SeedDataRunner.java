package com.devlancer.config;

import com.devlancer.entity.*;
import com.devlancer.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Seeds demo users and data when the database is empty. Run with default profile.
 * Password for all demo users: password123
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class SeedDataRunner implements CommandLineRunner {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final ApplicationRepository applicationRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already has data, skipping seed.");
            return;
        }
        log.info("Seeding demo data...");
        String encodedPassword = passwordEncoder.encode("password123");

        User admin = saveUser("admin@devlancer.com", encodedPassword, "Admin User", Role.ADMIN);
        User alice = saveUser("alice@company.com", encodedPassword, "Alice Requester", Role.REQUESTER);
        User bob = saveUser("bob@startup.io", encodedPassword, "Bob Manager", Role.REQUESTER);
        User carol = saveUser("carol@tech.com", encodedPassword, "Carol Lead", Role.REQUESTER);
        User dave = saveUser("dave@student.com", encodedPassword, "Dave Student", Role.CONTRIBUTOR);
        User eve = saveUser("eve@dev.com", encodedPassword, "Eve Developer", Role.CONTRIBUTOR);
        User frank = saveUser("frank@coder.io", encodedPassword, "Frank Coder", Role.CONTRIBUTOR);
        User grace = saveUser("grace@learner.com", encodedPassword, "Grace Learner", Role.CONTRIBUTOR);
        User henry = saveUser("henry@dev.com", encodedPassword, "Henry Dev", Role.CONTRIBUTOR);

        Task t1 = saveTask("Build REST API for inventory", "Design and implement a REST API for inventory management with CRUD operations.", TaskType.TASK, alice, "Java, Spring Boot, REST", "2 weeks");
        Task t2 = saveTask("Frontend dashboard with React", "Create a responsive dashboard with charts and data tables.", TaskType.TASK, alice, "React, TailwindCSS, Recharts", "10 days");
        Task t3 = saveTask("Backend micro-internship", "3-week internship: assist in backend services and database design.", TaskType.INTERNSHIP, bob, "Java, SQL, Git", "3 weeks");
        Task t4 = saveTask("Fix authentication bugs", "Debug and fix JWT refresh and session handling in existing app.", TaskType.TASK, bob, "Spring Security, JWT", "5 days");
        Task t5 = saveTask("Mobile app UI components", "Implement reusable UI component library for React Native.", TaskType.TASK, carol, "React Native, TypeScript", "2 weeks");
        Task t6 = saveTask("Data pipeline ETL task", "Build a small ETL pipeline to sync data from API to warehouse.", TaskType.TASK, alice, "Python, SQL, APIs", "1 week");
        Task t7 = saveTask("Documentation writer internship", "2-week internship: write technical docs and runbooks.", TaskType.INTERNSHIP, carol, "Technical writing, Markdown", "2 weeks");
        Task t8 = saveTask("Unit tests for payment module", "Add unit and integration tests for payment processing.", TaskType.TASK, bob, "JUnit, Mockito, Java", "4 days");
        Task t9 = saveTask("CI/CD pipeline setup", "Set up GitHub Actions for build, test and deploy.", TaskType.TASK, alice, "GitHub Actions, Docker", "1 week");
        Task t10 = saveTask("Database schema review", "Review and suggest indexes and normalization for existing schema.", TaskType.TASK, carol, "MySQL, SQL, Performance", "6 days");

        saveApplication(t1, dave, ApplicationStatus.PENDING, "I have experience with Spring Boot and would love to work on this.");
        saveApplication(t1, eve, ApplicationStatus.PENDING, "Completed similar APIs in my coursework.");
        saveApplication(t2, dave, ApplicationStatus.PENDING, "I know React and Recharts well.");
        saveApplication(t2, eve, ApplicationStatus.ACCEPTED, "Ready to start immediately.");
        saveApplication(t3, dave, ApplicationStatus.PENDING, "Looking for my first internship.");
        saveApplication(t3, grace, ApplicationStatus.PENDING, "Available for 3 weeks full-time.");
        saveApplication(t4, eve, ApplicationStatus.PENDING, "I have debugged auth issues before.");
        saveApplication(t5, frank, ApplicationStatus.PENDING, "React Native experience from personal projects.");
        saveApplication(t6, grace, ApplicationStatus.PENDING, "Python and ETL experience.");
        saveApplication(t7, henry, ApplicationStatus.PENDING, "I enjoy writing clear documentation.");
        saveApplication(t8, eve, ApplicationStatus.PENDING, "Strong in JUnit and testing.");
        saveApplication(t9, frank, ApplicationStatus.PENDING, "Familiar with GitHub Actions.");
        saveApplication(t10, henry, ApplicationStatus.PENDING, "Database design and tuning experience.");

        t2.setContributor(eve);
        t2.setStatus(TaskStatus.IN_PROGRESS);
        taskRepository.save(t2);

        saveNotification(alice, "New application from Dave Student for \"Build REST API for inventory\"", t1.getId());
        saveNotification(alice, "New application from Eve Developer for \"Frontend dashboard with React\"", t2.getId());
        saveNotification(eve, "Your application for \"Frontend dashboard with React\" was accepted. You can start working on it.", t2.getId());

        log.info("Demo data seeded. Login with any user using password: password123");
    }

    private User saveUser(String email, String passwordHash, String name, Role role) {
        User u = User.builder().email(email).passwordHash(passwordHash).name(name).role(role).build();
        return userRepository.save(u);
    }

    private Task saveTask(String title, String description, TaskType type, User requester, String skills, String estimatedTime) {
        Task t = Task.builder()
                .title(title)
                .description(description)
                .type(type)
                .status(TaskStatus.AVAILABLE)
                .requester(requester)
                .skillsRequired(skills)
                .estimatedTime(estimatedTime)
                .build();
        return taskRepository.save(t);
    }

    private Application saveApplication(Task task, User contributor, ApplicationStatus status, String coverMessage) {
        Application a = Application.builder()
                .task(task)
                .contributor(contributor)
                .status(status)
                .coverMessage(coverMessage)
                .build();
        return applicationRepository.save(a);
    }

    private void saveNotification(User user, String message, Long relatedTaskId) {
        Notification n = Notification.builder().user(user).message(message).relatedTaskId(relatedTaskId).build();
        notificationRepository.save(n);
    }
}
