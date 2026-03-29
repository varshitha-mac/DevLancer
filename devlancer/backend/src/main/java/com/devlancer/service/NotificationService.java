package com.devlancer.service;

import com.devlancer.entity.*;
import com.devlancer.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Create and serve notifications for status updates and events.
 */
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public void notifyNewApplication(User requester, Task task, Application app) {
        Notification n = Notification.builder()
                .user(requester)
                .message("New application from " + app.getContributor().getName() + " for \"" + task.getTitle() + "\"")
                .relatedTaskId(task.getId())
                .build();
        notificationRepository.save(n);
    }

    @Transactional
    public void notifyApplicationAccepted(User contributor, Task task) {
        Notification n = Notification.builder()
                .user(contributor)
                .message("Your application for \"" + task.getTitle() + "\" was accepted. You can start working on it.")
                .relatedTaskId(task.getId())
                .build();
        notificationRepository.save(n);
    }

    @Transactional
    public void notifyApplicationRejected(User contributor, Task task) {
        Notification n = Notification.builder()
                .user(contributor)
                .message("Your application for \"" + task.getTitle() + "\" was not accepted.")
                .relatedTaskId(task.getId())
                .build();
        notificationRepository.save(n);
    }

    @Transactional
    public void notifyTaskStatusChange(Task task, TaskStatus from, TaskStatus to) {
        if (task.getContributor() != null) {
            String msg = "Task \"" + task.getTitle() + "\" status changed from " + from + " to " + to + ".";
            Notification n = Notification.builder()
                    .user(task.getContributor())
                    .message(msg)
                    .relatedTaskId(task.getId())
                    .build();
            notificationRepository.save(n);
        }
        String msgReq = "Your task \"" + task.getTitle() + "\" status: " + to + ".";
        Notification nReq = Notification.builder()
                .user(task.getRequester())
                .message(msgReq)
                .relatedTaskId(task.getId())
                .build();
        notificationRepository.save(nReq);
    }

    @Transactional
    public void notifyContributorKudos(User contributor, Task task, String kudosMessage) {
        Notification n = Notification.builder()
                .user(contributor)
                .message(kudosMessage)
                .relatedTaskId(task.getId())
                .build();
        notificationRepository.save(n);
    }
}
