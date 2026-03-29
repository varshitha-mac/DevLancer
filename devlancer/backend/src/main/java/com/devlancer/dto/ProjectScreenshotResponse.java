package com.devlancer.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectScreenshotResponse {
    private Long id;
    private String filePath;
    private String originalName;
    private String contentType;
    private Long sizeBytes;
}
