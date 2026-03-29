package com.devlancer.dto;

import com.devlancer.entity.TaskType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TaskUpdateRequest {
    @NotBlank
    private String title;
    private String description;
    @NotNull
    private TaskType type;
    private String skillsRequired;
    @NotBlank
    private String estimatedTime;
}
