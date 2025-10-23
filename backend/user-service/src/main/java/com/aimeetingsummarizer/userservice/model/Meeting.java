package com.aimeetingsummarizer.userservice.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Document(collection = "meetings")
public class Meeting {
    @Id
    private String id;
    
    private String userId;
    private String title;
    private String description;
    private String status;
    private Integer duration;
    private List<String> participants = new ArrayList<>();
    private String audioFileUrl;
    private String transcriptionId;
    
    @CreatedDate
    private LocalDateTime createdAt;
    
    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
}
