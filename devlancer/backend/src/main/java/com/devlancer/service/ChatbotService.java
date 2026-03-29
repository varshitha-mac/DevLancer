package com.devlancer.service;

import com.devlancer.dto.ChatbotRequest;
import com.devlancer.dto.ChatbotResponse;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.regex.Pattern;

@Service
public class ChatbotService {

    private static final String FALLBACK = "I'm the DevLancer assistant and can only help with DevLancer-related questions. " +
            "Try asking about applying to tasks, creating internships, managing applications, dashboard features, or account settings.";

    private static final Map<Pattern, String> KNOWLEDGE_BASE = new LinkedHashMap<>();

    static {
        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(how|where|can i).*(apply|application).*(task|internship|job)"),
                "To apply for a task or internship:\n" +
                "1. Go to the Marketplace from the sidebar.\n" +
                "2. Browse or search for available tasks/internships.\n" +
                "3. Click on a listing to view details.\n" +
                "4. Click the \"Apply\" button and optionally write a cover message.\n" +
                "5. Submit your application!\n\n" +
                "Note: You must be logged in as a CONTRIBUTOR to apply. You can only apply once per listing."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(how|where|can i).*(create|post|add).*(task|internship|listing|job)"),
                "To create a task or internship:\n" +
                "1. Click \"Create Task\" in the sidebar (visible to REQUESTER and ADMIN roles).\n" +
                "2. Fill in the title, type (Task or Internship), description, required skills, and estimated time.\n" +
                "3. Click \"Create\" to publish it to the Marketplace.\n\n" +
                "Contributors can then discover and apply to your listing."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(what|explain).*(role|user type|account type)|(roles|contributor|requester|admin)"),
                "DevLancer has three user roles:\n\n" +
                "- **CONTRIBUTOR**: Can browse the marketplace, apply to tasks/internships, submit work, and build a portfolio.\n" +
                "- **REQUESTER**: Can create tasks/internships, review applications, accept/reject applicants, and verify completed work.\n" +
                "- **ADMIN**: Has all capabilities plus platform administration.\n\n" +
                "You choose your role when you sign up."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(where|how|can i).*(see|view|check|find).*(my|pending).*(application|applied)"),
                "You can see your applications in several ways:\n" +
                "1. **Dashboard**: The \"Pending Applications\" card shows your count. Click it to see details.\n" +
                "2. **Applied Internships**: In the sidebar (CONTRIBUTOR only), click \"Applied Internships\" to see all internship applications.\n" +
                "3. **My Applications API**: All your applications are tracked and accessible from the dashboard."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(application|apply).*(status|state|stage|mean)|status.*(mean|explanation|what)"),
                "Application statuses in DevLancer:\n\n" +
                "- **PENDING**: Your application has been submitted and is awaiting review by the requester.\n" +
                "- **ACCEPTED**: The requester accepted your application! You can start working on the task.\n" +
                "- **REJECTED**: The requester chose another candidate for this listing.\n\n" +
                "You'll receive notifications when your application status changes."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(task|internship).*(status|lifecycle|workflow|flow)|(available|in.progress|submitted|completed|verified).*(mean|what)"),
                "Task/Internship status workflow:\n\n" +
                "1. **AVAILABLE**: Open for applications from contributors.\n" +
                "2. **IN_PROGRESS**: A contributor has been accepted and is working on it.\n" +
                "3. **SUBMITTED**: The contributor has submitted their work for review.\n" +
                "4. **COMPLETED**: The requester has marked the work as complete.\n" +
                "5. **VERIFIED**: The task is verified and appears in the contributor's portfolio."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(how|where|can i).*(change|update|reset|forgot).*(password)|(password|forgot|reset)"),
                "Password management options:\n\n" +
                "- **Forgot Password**: On the login page, click \"Forgot password?\" to receive a 6-digit OTP by email.\n" +
                "- **Change Password**: When logged in, go to Settings (in the sidebar) to change your current password.\n" +
                "- **Reset Password**: Enter your email, OTP, and new password in the reset form.\n\n" +
                "Passwords must be at least 6 characters long."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(what|where|how).*(dashboard|stats|overview)"),
                "The Dashboard shows personalized information based on your role:\n\n" +
                "**For Contributors:**\n" +
                "- Tasks completed, active tasks, success rate, and pending applications.\n" +
                "- Click \"Pending Applications\" to see details in a popup.\n\n" +
                "**For Requesters:**\n" +
                "- Created tasks and internships with application counts.\n" +
                "- Click any created item to view it and manage applicants.\n\n" +
                "Both roles see recent notifications on the dashboard."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(what|where|how).*(notification|alert|message)"),
                "Notifications keep you updated on:\n" +
                "- New applications to your tasks (for Requesters)\n" +
                "- Application status changes (for Contributors)\n" +
                "- Task status updates\n\n" +
                "View them on your Dashboard. Click a notification with a related task to navigate to its details. Unread notifications are highlighted."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(what|where|how).*(portfolio|showcase|profile)"),
                "Your Portfolio showcases your completed work:\n" +
                "- It displays tasks/internships with status COMPLETED or VERIFIED.\n" +
                "- Portfolio is available for CONTRIBUTOR accounts from the sidebar.\n" +
                "- It's a great way to demonstrate your skills to potential requesters!"
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(what|where|how).*(marketplace|browse|search|find).*(task|internship|listing)"),
                "The Marketplace is where all tasks and internships are listed:\n" +
                "1. Access it from \"Marketplace\" in the sidebar.\n" +
                "2. Use the search bar to find specific listings.\n" +
                "3. Filter by type (Task/Internship) and status.\n" +
                "4. Click any card to view full details and apply."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(what|where|how).*(settings|account|profile.*(setting|edit))"),
                "Account Settings can be found in the sidebar under \"Settings\":\n" +
                "- Change your password\n" +
                "- View your account details\n\n" +
                "Your role, email, and name are shown at the bottom of the sidebar."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(what is|about|tell me about|explain).*(devlancer|this (app|platform|site))"),
                "DevLancer is a peer-to-peer micro-internship and task management platform.\n\n" +
                "- **Requesters** post tasks and internships they need help with.\n" +
                "- **Contributors** discover opportunities, apply, complete work, and build their portfolio.\n" +
                "- The platform manages the full lifecycle: posting → applying → working → reviewing → completing.\n\n" +
                "It's designed to connect people who need work done with skilled individuals looking for experience."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(how|can i).*(accept|reject|manage|review).*(application|applicant)"),
                "To manage applications for your task (REQUESTER only):\n" +
                "1. Go to the task details page by clicking on it.\n" +
                "2. Scroll down to see the \"Applicants\" section.\n" +
                "3. Review each applicant's cover message.\n" +
                "4. Click \"Accept\" or \"Reject\" for each application.\n\n" +
                "When you accept an applicant, they become the contributor and the task moves to IN_PROGRESS."
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(hi|hello|hey|good morning|good afternoon|good evening|greetings)"),
                "Hello! I'm the DevLancer assistant. I can help you with:\n" +
                "- How to apply for tasks/internships\n" +
                "- Creating and managing tasks\n" +
                "- Understanding user roles\n" +
                "- Dashboard and application statuses\n" +
                "- Password and account management\n" +
                "- Portfolio and marketplace features\n\n" +
                "What would you like to know?"
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)(help|support|assist|what can you do|features)"),
                "I can help you with DevLancer topics including:\n\n" +
                "- Applying for tasks and internships\n" +
                "- Creating tasks/internships (for Requesters)\n" +
                "- Checking application status\n" +
                "- Understanding the Dashboard\n" +
                "- Managing your password\n" +
                "- Using the Marketplace\n" +
                "- Building your Portfolio\n" +
                "- Understanding roles (Contributor, Requester, Admin)\n" +
                "- Notification system\n\n" +
                "Just ask me a question about any of these topics!"
        );

        KNOWLEDGE_BASE.put(
                Pattern.compile("(?i)thank|thanks|thx|appreciate"),
                "You're welcome! Feel free to ask if you have more questions about DevLancer."
        );
    }

    public ChatbotResponse processMessage(ChatbotRequest request) {
        String message = request.getMessage().trim();

        for (Map.Entry<Pattern, String> entry : KNOWLEDGE_BASE.entrySet()) {
            if (entry.getKey().matcher(message).find()) {
                return ChatbotResponse.builder().reply(entry.getValue()).build();
            }
        }

        return ChatbotResponse.builder().reply(FALLBACK).build();
    }
}
