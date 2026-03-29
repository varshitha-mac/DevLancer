package com.devlancer.controller;

import com.devlancer.dto.ChatbotRequest;
import com.devlancer.dto.ChatbotResponse;
import com.devlancer.service.ChatbotService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;

    @PostMapping("/message")
    public ResponseEntity<ChatbotResponse> message(@Valid @RequestBody ChatbotRequest request) {
        return ResponseEntity.ok(chatbotService.processMessage(request));
    }
}
